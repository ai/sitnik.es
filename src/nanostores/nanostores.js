import { loadImage, onSwipe } from '../swipe.js'

for (let image of document.querySelectorAll('.nanostores')) {
  let original = image.src
  let lion = image.dataset.hover
  let area = image.closest('a') ?? image
  let current = original
  let hovered = false
  let loading

  function show(src) {
    current = src
    image.src = src
  }

  area.addEventListener('mouseenter', () => {
    hovered = true
    loading ??= loadImage(lion)
    loading.then(() => {
      if (hovered) show(lion)
    })
  })

  area.addEventListener('mouseleave', () => {
    hovered = false
    show(original)
  })

  onSwipe(area, async () => {
    let pick = current === original ? lion : original
    await loadImage(pick)
    show(pick)
  })
}
