import { onSwipe } from '../swipe.js'

let cards = document.querySelectorAll(
  '.card.is-projects-logux, .card.is-projects-linguopunk'
)

for (let card of cards) {
  let title = card.querySelector('.card_title')
  let original = title.textContent
  let brand = card.className.match(/is-projects-(\w+)/)[1]
  let hovered = false

  function update() {
    let active = hovered || card.classList.contains('is-brand')
    title.textContent = active ? brand : original
  }

  card.addEventListener('mouseenter', () => {
    hovered = true
    update()
  })

  card.addEventListener('mouseleave', () => {
    hovered = false
    update()
  })

  onSwipe(card, async () => {
    await document.fonts.load('1em Kurbanistika', brand)
    card.classList.toggle('is-brand')
    update()
  })
}
