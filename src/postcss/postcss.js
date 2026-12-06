import { loadImage, onSwipe, randomOf } from '../swipe.js'

for (let image of document.querySelectorAll('.postcss')) {
  let original = image.src
  let seals = image.dataset.seals.split(' ')
  let area = image.closest('a') ?? image
  let current = original
  let hovered = false
  let last, loading, next

  function show(src) {
    current = src
    image.src = src
  }

  function prepare() {
    next = randomOf(seals.filter(i => i !== last))
    loading = loadImage(next)
  }

  area.addEventListener('mouseenter', () => {
    hovered = true
    if (!loading) prepare()
    let seal = next
    loading.then(() => {
      if (hovered && current === original) {
        show(seal)
        last = seal
        prepare()
      }
    })
  })

  area.addEventListener('mouseleave', () => {
    hovered = false
    show(original)
  })

  onSwipe(area, async () => {
    let pick = randomOf([original, ...seals].filter(i => i !== current))
    await loadImage(pick)
    show(pick)
  })
}
