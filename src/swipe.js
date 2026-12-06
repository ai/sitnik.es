export function onSwipe(element, callback) {
  let start
  element.style.touchAction = 'pan-y pinch-zoom'

  element.addEventListener(
    'touchstart',
    e => {
      if (e.touches.length === 1) {
        start = [e.touches[0].clientX, e.touches[0].clientY]
      } else {
        start = undefined
      }
    },
    { passive: true }
  )

  element.addEventListener('touchend', e => {
    if (!start) return
    let touch = e.changedTouches[0]
    let dx = touch.clientX - start[0]
    let dy = touch.clientY - start[1]
    start = undefined
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) callback()
  })
}

export function loadImage(src) {
  let image = new Image()
  image.src = src
  return image.decode().catch(() => {})
}

export function randomOf(list) {
  return list[Math.floor(Math.random() * list.length)]
}
