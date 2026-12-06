for (let image of document.querySelectorAll('.postcss')) {
  let original = image.src
  let seals = image.dataset.seals.split(' ')
  let area = image.closest('a') ?? image
  let hovered = false
  let last, loading, next

  function prepare() {
    let other = seals.filter(i => i !== last)
    next = other[Math.floor(Math.random() * other.length)]
    let loader = new Image()
    loader.src = next
    loading = loader.decode().catch(() => {})
  }

  area.addEventListener('mouseenter', () => {
    hovered = true
    if (!loading) prepare()
    let seal = next
    loading.then(() => {
      if (hovered && image.src === original) {
        image.src = seal
        last = seal
        prepare()
      }
    })
  })

  area.addEventListener('mouseleave', () => {
    hovered = false
    image.src = original
  })
}
