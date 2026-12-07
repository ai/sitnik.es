import visited from './dots.js'
import { CAMERA_DISTANCE, FIELD_OF_VIEW, RADIUS } from './geometry.js'
import route from './route.js'

const IS_WORKER = typeof window !== 'object'
const DEGREE = Math.PI / 180
const ARC_STEP = 2 * DEGREE
const ROUTE_RADIUS = RADIUS * 1.001

// Shaders

const SHARED = /* glsl */ `
  precision highp float;
  // Right, up, and back axes of the camera
  uniform mat3 cam;
  // 0 is the Earth, 1 is dots of visited cities, 2 is the marker,
  // 3 is the route between cities
  uniform lowp int part;
  varying vec3 vPos;
  varying vec2 vUv;
`

const VERTEX = /* glsl */ `
  attribute vec3 pos;
  attribute vec2 uv;

  void main() {
    vPos = pos;
    vUv = uv;
    vec3 point = pos * cam;
    // The marker always faces the camera and stands on its bottom center
    if (part == 2) point.xy += (uv - vec2(.5, 0.)) * .1;
    // The camera is 2 units away from the Earth center, looks at it
    // with 45° field of view, and sees everything between 1 and 3 units
    gl_Position = vec4(
      point.xy / tan(radians(${(FIELD_OF_VIEW / 2).toFixed(1)})),
      1. - 2. * point.z,
      ${CAMERA_DISTANCE.toFixed(1)} - point.z
    );
    // The marker is above everything until it goes behind the horizon
    if (part == 2 && point.z > ${RADIUS ** 2 / 2}) {
      gl_Position.z = -gl_Position.w;
    }
  }
`

const FRAGMENT = /* glsl */ `
  uniform sampler2D map;
  uniform sampler2D here;
  uniform vec3 sun;

  void main() {
    if (part == 0) {
      vec3 normal = normalize(vPos);
      vec3 eye = normalize(2. * cam[2] - vPos);
      vec3 mid = normalize(sun + eye);
      // #4f4f4f light from the Sun
      float light = .3098 * max(dot(normal, sun), 0.);
      // A little shine of Blinn–Phong reflection
      float angle = dot(eye, mid);
      float fresnel = exp2((-5.55473 * angle - 6.98316) * angle);
      float shine = (.0667 + .9333 * fresnel) * 4. *
        pow(max(dot(normal, mid), 0.), 30.);
      // With #909090 ambient light
      gl_FragColor = vec4(
        texture2D(map, vUv).rgb * (.5647 + light) + light * shine,
        1.
      );
    } else if (part == 1) {
      gl_FragColor = vec4(1.);
    } else if (part == 3) {
      gl_FragColor = vec4(1., 1., 1., .6);
    } else {
      gl_FragColor = texture2D(here, vUv);
    }
  }
`

// Base

let canvasHeight, cameraLat, cameraLng, finishLoading, gl, parts, pixelRatio
let prevRotate, sun, uniforms

let ready = false
let rotating = true
let visible = true
let looping = false
let showRoute = false

// Helpers

function position(lat, lng, radius) {
  return [
    radius * Math.cos(lat * DEGREE) * Math.cos(lng * DEGREE),
    radius * Math.sin(lat * DEGREE),
    -radius * Math.cos(lat * DEGREE) * Math.sin(lng * DEGREE)
  ]
}

async function loadImage(url) {
  if (IS_WORKER) {
    let response = await fetch(url)
    return createImageBitmap(await response.blob(), {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none'
    })
  } else {
    let image = new Image()
    image.src = url
    await image.decode()
    return image
  }
}

function loadTexture(unit, image) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  )
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  let anisotropic = gl.getExtension('EXT_texture_filter_anisotropic')
  if (anisotropic) {
    gl.texParameterf(
      gl.TEXTURE_2D,
      anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(8, gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
    )
  }
  if (IS_WORKER) image.close()
}

function render() {
  if (!ready) return
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.uniform3fv(uniforms.sun, sun)
  gl.uniformMatrix3fv(uniforms.cam, false, [
    ...position(0, cameraLng + 90, 1),
    ...position(cameraLat + 90, cameraLng, 1),
    ...position(cameraLat, cameraLng, 1)
  ])
  for (let part of showRoute ? [0, 1, 3, 2] : [0, 1, 2]) {
    gl.uniform1i(uniforms.part, part)
    gl.drawElements(
      part === 3 ? gl.LINES : gl.TRIANGLES,
      parts[part + 1] - parts[part],
      gl.UNSIGNED_SHORT,
      2 * parts[part]
    )
  }
}

function move(start, end) {
  cameraLng -= (120 * (end[0] - start[0])) / canvasHeight
  cameraLat += (120 * (end[1] - start[1])) / canvasHeight
  cameraLat = Math.max(-90, Math.min(90, cameraLat))
  render()
}

// Scene

// Every vertex is x, y, z of position and u, v of texture.
// Indices are 16-bit, so the scene can’t have more than 65 536 vertices
// (it is around 750 dots).

function createScene(here) {
  let vertices = []
  let indices = []

  function addSphere(center, radius, segments) {
    let first = vertices.length / 5
    for (let y = 0; y <= segments; y++) {
      for (let x = 0; x <= segments; x++) {
        let u = x / segments
        let v = y / segments
        let point = position(90 - 180 * v, 360 * u - 180, radius)
        vertices.push(
          center[0] + point[0],
          center[1] + point[1],
          center[2] + point[2],
          u,
          1 - v
        )
        if (x < segments && y < segments) {
          let top = first + y * (segments + 1) + x
          let bottom = top + segments + 1
          indices.push(top + 1, top, bottom + 1, top, bottom, bottom + 1)
        }
      }
    }
  }

  addSphere([0, 0, 0], RADIUS, 64)
  parts = [0, indices.length]

  for (let [lat, lng] of visited) {
    addSphere(position(lat, lng, RADIUS), 0.004, 8)
  }
  parts.push(indices.length)

  let corner = vertices.length / 5
  vertices.push(...here, 0, 0, ...here, 1, 0, ...here, 1, 1, ...here, 0, 1)
  indices.push(corner, corner + 1, corner + 2, corner, corner + 2, corner + 3)
  parts.push(indices.length)

  for (let i = 1; i < route.length; i++) {
    let from = position(...visited[route[i - 1]], 1)
    let to = position(...visited[route[i]], 1)
    let angle = Math.acos(
      Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2])
    )
    let steps = Math.max(1, Math.ceil(angle / ARC_STEP))
    for (let step = i === 1 ? 0 : 1; step <= steps; step++) {
      let t = step / steps
      let a = angle ? Math.sin((1 - t) * angle) / Math.sin(angle) : 1 - t
      let b = angle ? Math.sin(t * angle) / Math.sin(angle) : t
      let index = vertices.length / 5
      vertices.push(
        ...from.map((coord, axis) => ROUTE_RADIUS * (a * coord + b * to[axis])),
        0,
        0
      )
      if (step > 0) indices.push(index - 1, index)
    }
  }
  parts.push(indices.length)

  return [new Float32Array(vertices), new Uint16Array(indices)]
}

async function setup(mapUrl, hereUrl, background, here) {
  ready = false
  let images = Promise.all([loadImage(mapUrl), loadImage(hereUrl)])

  gl.enable(gl.BLEND)
  gl.enable(gl.CULL_FACE)
  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(background, background, background, 1)

  let program = gl.createProgram()
  let shaders = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT]
  ]
  for (let [type, source] of shaders) {
    let shader = gl.createShader(type)
    gl.shaderSource(shader, SHARED + source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, 'pos')
  gl.bindAttribLocation(program, 1, 'uv')
  gl.linkProgram(program)
  gl.useProgram(program)

  uniforms = {}
  for (let name of ['cam', 'here', 'part', 'sun']) {
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  gl.uniform1i(uniforms.here, 1)

  let [vertices, indices] = createScene(here)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12)

  let [mapImage, hereImage] = await images
  loadTexture(0, mapImage)
  loadTexture(1, hereImage)
  ready = true
  render()
}

// Light

function moveSun() {
  let now = new Date()
  let solstice = new Date(now.getFullYear(), 5, 21)
  let days = (now - solstice) / (1000 * 60 * 60 * 24)
  let sunLat = 23.44 * Math.cos((2 * Math.PI * days) / 365.26)
  let sunLng = 180 - 15 * (now.getUTCHours() + now.getUTCMinutes() / 60)
  sun = position(sunLat, sunLng, 1)
}

moveSun()
setInterval(moveSun, 30 * 60 * 1000)

// Auto-rotate on the start

function rotate() {
  if (!rotating || !visible) {
    looping = false
    return
  }
  let now = Date.now()
  move([0, 0], [(prevRotate - now) / 100, 0])
  prevRotate = now
  requestAnimationFrame(rotate)
}

function startRotation() {
  if (looping || !rotating || !visible || !ready) return
  looping = true
  prevRotate = Date.now()
  requestAnimationFrame(rotate)
}

// Messages

let commands = {
  async init(
    canvas,
    width,
    height,
    ratio,
    mapUrl,
    hereUrl,
    isDark,
    reduceMotion,
    latitude,
    longitude
  ) {
    rotating = !reduceMotion
    gl = canvas.getContext('webgl', { alpha: false, antialias: true })
    if (!gl) {
      finishLoading(0)
      return
    }
    pixelRatio = ratio
    cameraLat = latitude > 0 ? 20 : -20
    cameraLng = longitude
    commands.resize(width, height)

    function start() {
      return setup(
        mapUrl,
        hereUrl,
        isDark ? 0.2 : 1,
        position(latitude, longitude, RADIUS)
      )
    }

    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault()
    })
    canvas.addEventListener('webglcontextrestored', start)

    await start()
    finishLoading(1)
    startRotation()
  },

  move(start, end) {
    rotating = false
    move(start, end)
  },

  route(show) {
    showRoute = show
    render()
  },

  visible(isVisible) {
    visible = isVisible
    startRotation()
  },

  resize(width, height) {
    gl.canvas.width = width * pixelRatio
    gl.canvas.height = height * pixelRatio
    canvasHeight = height
    render()
  }
}

// Main

function onMessage(e) {
  if (!gl && e.data[0] !== 'init') return
  commands[e.data[0]].apply(null, e.data.slice(1))
}

if (IS_WORKER) {
  onmessage = onMessage
  finishLoading = postMessage
} else {
  window.wS = data => {
    onMessage({ data })
  }
  finishLoading = window.wM
}
