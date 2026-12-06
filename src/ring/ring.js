const TURN = 12000

for (let badge of document.querySelectorAll('.ring')) {
  let ring = badge.querySelector('.ring_text')
  let start

  badge.addEventListener('mouseenter', () => {
    start = performance.now()
  })

  badge.addEventListener('mouseleave', () => {
    let angle = (((performance.now() - start) % TURN) / TURN) * 360
    ring.style.transition = 'none'
    ring.style.rotate = `${angle}deg`
    ring.getBoundingClientRect()
    ring.style.transition = ''
    ring.style.rotate = ''
  })
}
