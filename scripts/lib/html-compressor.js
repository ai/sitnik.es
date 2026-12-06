import { join } from 'node:path'

import { SRC } from './dirs.js'

const IS_IMAGE = /\.(webp|avif|ico|png|jpg|svg)$/

export function htmlCompressor(js, images, css) {
  return tree => {
    tree.walk(i => {
      if (i.attrs) {
        for (let attr in i.attrs) {
          if (IS_IMAGE.test(i.attrs[attr])) {
            i.attrs[attr] = i.attrs[attr]
              .split(' ')
              .map(path => {
                let file = join(SRC, 'en', path)
                if (!images[file]) throw new Error('Unknown image ' + path)
                return `/${images[file]}`
              })
              .join(' ')
          }
        }
      }
      if (i.tag === 'link' && i.attrs.rel === 'stylesheet') {
        return [{ content: [css], tag: 'style' }]
      } else if (i.tag === 'script') {
        return {
          content: js,
          tag: 'script'
        }
      } else {
        return i
      }
    })
  }
}
