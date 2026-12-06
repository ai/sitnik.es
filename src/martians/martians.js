for (let image of document.querySelectorAll('.martians_image')) {
  let original = image.src
  let variants = image.dataset.hover.split(' ')
  let last

  image.addEventListener('mouseenter', () => {
    let other = variants.filter(i => i !== last)
    last = other[Math.floor(Math.random() * other.length)]
    image.src = last
  })

  image.addEventListener('mouseleave', () => {
    image.src = original
  })
}
