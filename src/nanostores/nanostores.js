for (let image of document.querySelectorAll('.nanostores')) {
  let original = image.src
  let area = image.closest('a') ?? image
  let hovered = false
  let loading

  area.addEventListener('mouseenter', () => {
    hovered = true
    if (!loading) {
      let loader = new Image()
      loader.src = image.dataset.hover
      loading = loader.decode().catch(() => {})
    }
    loading.then(() => {
      if (hovered) image.src = image.dataset.hover
    })
  })

  area.addEventListener('mouseleave', () => {
    hovered = false
    image.src = original
  })
}
