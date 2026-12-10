import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import feed from '../../src/feed/feed.js'
import { formatValue, loadData } from './data.js'
import { FEED, SRC } from './dirs.js'
import { LANGS } from './langs.js'
import { MyError } from './my-error.js'

const SOURCE_LANG = 'ru'
const SOURCE_LETTERS = /[а-яё]/i
const ART_FORMATS = ['svg', 'avif', 'webp', 'png', 'jpg']
const COLOR = /^oklch\(\d(\.\d+)? \d(\.\d+)? \d+(\.\d+)?\)$/
const CARDS = feed.flatMap(i => i.links ?? [])
const VARIABLE = /\{([a-z-]+):([^}]+)\}/g
const SLOT = /\{([a-z-]+)\}/g
const LINK = /\[([^\]]+)\]\(([a-z-]+)\)((?: —)?[^ <[]*)/g
const BOLD = /\*\*(.+?)\*\*/g
const ITALIC = /\*(.+?)\*/g

function escape(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function variablesOf(text) {
  return [...text.matchAll(VARIABLE)].map(i => i[0].slice(1, -1))
}

function withoutArguments(text) {
  return text.replace(VARIABLE, '{$1}')
}

function slotsOf(template) {
  return [...template.matchAll(SLOT)]
    .map(i => i[1])
    .toSorted((a, b) => a.localeCompare(b))
    .join()
}

function sorted(names) {
  return names.toSorted((a, b) => a.localeCompare(b)).join()
}

function linksOf(text) {
  return sorted([...text.matchAll(LINK)].map(i => i[2]))
}

function boldsOf(text) {
  return [...text.matchAll(BOLD)].length
}

function italicsOf(text) {
  return [...text.replace(BOLD, '').matchAll(ITALIC)].length
}

function nameOf(card) {
  return (card.art ?? card.cover)?.replace('/', '-')
}

function findArt(name) {
  let format = ART_FORMATS.find(i => existsSync(join(FEED, `${name}.${i}`)))
  return format && `${name}.${format}`
}

function byLang(value, lang) {
  return value[lang] ?? value.en ?? value
}

function visible(card, lang) {
  return !lang || !card.langs || card.langs.includes(lang)
}

function textsOf(block, lang) {
  if (!visible(block, lang)) return []
  let cards = (block.links ?? []).filter(i => visible(i, lang))
  return [
    block.text,
    block.title,
    block.donate,
    ...(block.stats ?? []),
    ...cards.flatMap(i => [i.title, i.note, i.description, i.extra?.title])
  ]
    .filter(Boolean)
    .flatMap(i => (typeof i === 'string' ? i : Object.values(i)))
}

async function loadTranslations() {
  let translations = {}
  await Promise.all(
    LANGS.map(async lang => {
      translations[lang] = {}
      if (lang !== SOURCE_LANG) {
        let file = await readFile(join(SRC, lang, 'feed.json'))
        translations[lang] = JSON.parse(file)
      }
    })
  )
  return translations
}

function check(translations) {
  let errors = []
  let colors = {}
  for (let block of feed) {
    if (block.art && !findArt(block.art)) {
      errors.push(`No image src/feed/${block.art}.*`)
    }
    if (block.text) {
      if (linksOf(block.text) !== sorted(Object.keys(block.urls ?? {}))) {
        errors.push(`Links in text do not match urls in:\n  ${block.text}`)
      }
    }
    for (let [key, icon] of Object.entries(block.icons ?? {})) {
      if (!block.urls?.[key]) errors.push(`No link ${key} for icon ${icon}`)
      if (!findArt(icon)) errors.push(`No image src/feed/${icon}.*`)
    }
    if (block.link && !block.title) {
      errors.push(`No title for logo link ${block.link}`)
    }
  }
  for (let card of CARDS) {
    for (let image of [...(card.gallery ?? []), card.icon].filter(Boolean)) {
      if (!findArt(image)) errors.push(`No image src/feed/${image}.*`)
    }
    let name = nameOf(card)
    if (!name) {
      if (!card.title) errors.push(`No art, cover or title for ${card.url}`)
      continue
    }
    for (let image of [card.art, card.cover].filter(Boolean)) {
      if (!findArt(image)) errors.push(`No image src/feed/${image}.*`)
    }
    if (!COLOR.test(card.color)) {
      errors.push(`Color of ${name} must be like oklch(0.6 0.2 30)`)
    }
    if (card.accent && !COLOR.test(card.accent)) {
      errors.push(`Accent of ${name} must be like oklch(0.6 0.2 30)`)
    }
    if (card.background && !COLOR.test(card.background)) {
      errors.push(`Background of ${name} must be like oklch(0.6 0.2 30)`)
    }
    colors[name] ??= card.color
    if (colors[name] !== card.color) {
      errors.push(`Different colors for src/feed/${card.art ?? card.cover}.*`)
    }
  }
  for (let lang of LANGS) {
    if (lang === SOURCE_LANG) continue
    let file = `src/${lang}/feed.json`
    let templates = new Set(
      feed.flatMap(i => textsOf(i, lang)).map(withoutArguments)
    )
    for (let template of templates) {
      let translation = translations[lang][template]
      if (!translation) {
        if (SOURCE_LETTERS.test(template)) {
          errors.push(`No translation in ${file} for:\n  ${template}`)
        }
      } else if (slotsOf(translation) !== slotsOf(template)) {
        errors.push(`Different variables in ${file} for:\n  ${template}`)
      } else if (linksOf(translation) !== linksOf(template)) {
        errors.push(`Different links in ${file} for:\n  ${template}`)
      } else if (boldsOf(translation) !== boldsOf(template)) {
        errors.push(`Different bold text in ${file} for:\n  ${template}`)
      } else if (italicsOf(translation) !== italicsOf(template)) {
        errors.push(`Different italic text in ${file} for:\n  ${template}`)
      }
    }
    for (let template in translations[lang]) {
      if (!templates.has(template)) {
        errors.push(`Unused translation in ${file} for:\n  ${template}`)
      }
    }
  }
  if (errors.length > 0) throw new MyError(errors.join('\n'))
}

export async function checkFeed() {
  check(await loadTranslations())
}

export function feedStyles() {
  return [...new Map(CARDS.filter(nameOf).map(i => [nameOf(i), i]))]
    .map(([name, card]) => {
      let styles = Object.entries({
        '--card-accent': card.accent,
        '--card-art-position': card.artPosition,
        '--card-cover-ratio': card.coverRatio,
        '--card-background': card.background,
        '--card-background-hover':
          card.background && `oklch(from ${card.background} calc(l - 0.015) calc(c + 0.014) h)`,
        '--card-color': card.color
      })
        .filter(([, value]) => value)
        .map(([key, value]) => `${key}:${value}`)
      return `.card.is-${name}{${styles.join(';')}}`
    })
    .join('')
}

function prioritize(blocks) {
  let first = blocks.filter(i => i.links).slice(0, 3)
  for (let block of first) {
    block.eager = true
    let cover = block.links.find(i => i.cover)
    if (cover) cover.priority = true
  }
  return blocks
}

function sectionsOf(blocks) {
  let sections = [[]]
  for (let block of blocks) {
    if (block.space) {
      sections.push([])
    } else {
      sections.at(-1).push(block)
    }
  }
  return sections.filter(i => i.length > 0)
}

export async function loadFeed() {
  let translations = await loadTranslations()
  check(translations)
  let data = await loadData([
    ...new Set(feed.flatMap(i => textsOf(i)).flatMap(variablesOf))
  ])

  function localize(lang, text, short, urls, icons = {}) {
    let template = withoutArguments(text)
    let variables = variablesOf(text)
    return escape(translations[lang][template] ?? template)
      .replaceAll(' →', '\u00A0→')
      .replace(SLOT, (_, type) => {
        let index = variables.findIndex(i => i.startsWith(type + ':'))
        let [variable] = variables.splice(index, 1)
        let value = formatValue(lang, variable, data[variable], short)
        return value.replaceAll(' ', '\u00A0')
      })
      .replace(BOLD, '<strong>$1</strong>')
      .replace(ITALIC, '<em>$1</em>')
      .replace(LINK, (_, words, key, tail) => {
        let href = escape(byLang(urls[key], lang)).replaceAll('"', '&quot;')
        let icon = icons[key]
          ? `<img class="feed_icon" src="../feed/${findArt(icons[key])}" alt="">`
          : ''
        let a = `<a class="link" href="${href}" target="_blank">${words}</a>`
        return icon || tail
          ? `<span class="feed_glued">${icon}${a}${tail}</span>`
          : a
      })
  }

  return Object.fromEntries(
    LANGS.map(lang => [
      lang,
      sectionsOf(
        prioritize(
          feed
            .filter(block => visible(block, lang))
            .map(block => {
              if (block.text) {
                return {
                  art: block.art && findArt(block.art),
                  hideInUS: block.hideInUS?.includes(lang),
                  link: block.link,
                  martians: block.martians,
                  me: block.me,
                  photo: block.photo,
                  ring: block.stats?.map(i =>
                    localize(lang, i, true)
                      .replaceAll('<strong>', '<tspan font-weight="bold">')
                      .replaceAll('</strong>', '</tspan>')
                  ),
                  donate: block.donate && localize(lang, block.donate),
                  text: localize(lang, block.text, false, block.urls, block.icons),
                  title: block.title && localize(lang, block.title)
                }
              } else if (block.links) {
                let links = block.links
                  .filter(card => visible(card, lang))
                  .map(card => ({
                    ...card,
                    art: card.art && findArt(card.art),
                    cover: card.cover && findArt(card.cover),
                    description:
                      card.description && localize(lang, card.description, true),
                    gallery: card.gallery?.map(findArt),
                    icon: card.icon && findArt(card.icon),
                    extra: card.extra && {
                      bottom: card.extra.bottom,
                      title: localize(lang, card.extra.title),
                      url: card.extra.url
                    },
                    name: nameOf(card),
                    note:
                      card.note && localize(lang, byLang(card.note, lang), true),
                    title: card.title && localize(lang, card.title),
                    url: byLang(card.url, lang)
                  }))
                return {
                  links,
                  logos: links.every(i => !i.cover),
                  mixed: links.some(i => i.cover) && links.some(i => !i.cover),
                  tiles: block.tiles
                }
              } else {
                return block
              }
            })
        )
      )
    ])
  )
}
