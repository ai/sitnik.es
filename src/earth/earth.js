import { query } from '../query.js'
import { SCREEN_RADIUS } from './geometry.js'

let initializing, postMessage, rotateStart

let earth = query('.earth')
let canvas = query('.earth_canvas')
let workerUrl = query('[as=script]').href

function move(x, y) {
  postMessage(['move', rotateStart, [x, y]])
  rotateStart = [x, y]
}

function mouseMove(e) {
  move(e.clientX, e.clientY)
}

function mouseUp() {
  document.body.classList.remove('is-grabbing')
  document.removeEventListener('mousemove', mouseMove, false)
  document.removeEventListener('mouseup', mouseUp, false)
}

function startEarth(offscreen) {
  postMessage(
    [
      'init',
      offscreen,
      earth.clientWidth,
      earth.clientHeight,
      window.devicePixelRatio,
      query('[as=image][href*=map]').href,
      query('[as=image][href*=here]').href,
      window.matchMedia('(prefers-color-scheme: dark)').matches,
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      parseFloat(earth.dataset.lat),
      parseFloat(earth.dataset.lng)
    ],
    [offscreen]
  )

  window.addEventListener('resize', () => {
    postMessage(['resize', earth.clientWidth, earth.clientHeight])
  })

  new IntersectionObserver(entries => {
    postMessage(['visible', entries.at(-1).isIntersecting])
  }).observe(earth)

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      postMessage(['resize', earth.clientWidth, earth.clientHeight])
    }
  })

  canvas.addEventListener('mousedown', e => {
    if (e.button === 0) {
      // left
      rotateStart = [e.clientX, e.clientY]
      e.preventDefault()
      document.addEventListener('mousemove', mouseMove, false)
      document.addEventListener('mouseup', mouseUp, false)
      document.body.classList.add('is-grabbing')
    }
  })

  if (window.innerWidth > 980) {
    canvas.addEventListener(
      'touchstart',
      e => {
        if (e.touches.length === 1) {
          rotateStart = [e.touches[0].pageX, e.touches[0].pageY]
        }
      },
      { passive: true }
    )
    canvas.addEventListener(
      'touchmove',
      e => {
        if (e.touches.length === 1) {
          move(e.touches[0].pageX, e.touches[0].pageY)
        }
      },
      { passive: true }
    )
  } else {
    let dragging = false
    canvas.addEventListener('touchstart', e => {
      dragging = false
      if (e.touches.length !== 1) return
      let touch = e.touches[0]
      let rect = canvas.getBoundingClientRect()
      let x = touch.clientX - rect.left - rect.width / 2
      let y = touch.clientY - rect.top - rect.height / 2
      if (Math.hypot(x, y) > rect.width * SCREEN_RADIUS) return
      dragging = true
      e.preventDefault()
      rotateStart = [touch.pageX, touch.pageY]
    })
    canvas.addEventListener('touchmove', e => {
      if (dragging && e.touches.length === 1) {
        e.preventDefault()
        move(e.touches[0].pageX, e.touches[0].pageY)
      }
    })
  }
}

function finishLoading(loaded) {
  if (loaded) {
    canvas.style.opacity = 1
    query('.earth_loading').remove()
  } else {
    earth.classList.add('is-disabled')
  }
}

export function toggleRoute(show) {
  if (postMessage) postMessage(['route', show])
}

export function showEarth() {
  if (initializing) return
  initializing = true

  if (canvas.transferControlToOffscreen) {
    let worker = new Worker(workerUrl)
    postMessage = (data, transfer) => worker.postMessage(data, transfer)
    worker.onmessage = e => finishLoading(e.data)
    startEarth(canvas.transferControlToOffscreen())
  } else {
    let script = document.createElement('script')
    script.src = workerUrl
    script.async = true
    script.onload = () => {
      postMessage = window.wS
      startEarth(canvas)
    }
    window.wM = finishLoading
    document.head.appendChild(script)
  }
}
