import { loadImage, onSwipe, randomOf } from '../swipe.js'

for (let image of document.querySelectorAll('.martians_image')) {
  let original = image.src
  let variants = image.dataset.hover.split(' ')
  let current = original
  let last

  function show(src) {
    current = src
    image.src = src
  }

  image.addEventListener('mouseenter', () => {
    last = randomOf(variants.filter(i => i !== last))
    show(last)
  })

  image.addEventListener('mouseleave', () => {
    show(original)
  })

  onSwipe(image.closest('a') ?? image, async () => {
    let next = randomOf([original, ...variants].filter(i => i !== current))
    await loadImage(next)
    show(next)
  })
}
