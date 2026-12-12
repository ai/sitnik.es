#!/usr/bin/env node

import { transformSync } from '@babel/core'
import rollupCommonJS from '@rollup/plugin-commonjs'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'
import { globby } from 'globby'
import { createHash } from 'node:crypto'
import { ReadStream } from 'node:fs'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import pico from 'picocolors'
import postcss from 'postcss'
import postcssLoadConfig from 'postcss-load-config'
import posthtml from 'posthtml'
import pug from 'pug'
import { rollup } from 'rollup'
import { minify } from 'terser'

import { CITIES, COUNTRIES, DIST, NGINX, SRC } from './lib/dirs.js'
import { feedStyles, loadFeed } from './lib/feed.js'
import { htmlCompressor } from './lib/html-compressor.js'
import { LANGS } from './lib/langs.js'
import { MyError } from './lib/my-error.js'
import stripDebug from './strip-debug-plugin.js'

const LOCATION = {
  ca: { city: 'Barcelona', country: 'Espanya', region: 'Catalunya' },
  en: { city: 'Barcelona', country: 'Spain' },
  es: { city: 'Barcelona', country: 'España' },
  latitude: 41.38,
  longitude: 2.18,
  ru: { city: 'Барселона', country: 'Испания' }
}

// Helpers

function sha256(string) {
  return createHash('sha256').update(string, 'utf8').digest('base64')
}

let hashCache = {}

async function hashFile(file) {
  if (!hashCache[file]) {
    let hash = createHash('sha1')
    let stream = ReadStream(file)
    stream.on('data', data => {
      hash.update(data)
    })
    await new Promise(resolve => {
      stream.on('end', () => {
        hashCache[file] = hash.digest('hex').slice(0, 8)
        resolve()
      })
    })
  }
  return hashCache[file]
}

// Removes comments and unnecessary spaces from shaders marked by /* glsl */
function minifyShaders() {
  return {
    name: 'minify-shaders',
    transform(code) {
      return code.replace(/\/\* glsl \*\/\s*`[^`]*`/g, shader =>
        shader
          .split(/(\$\{[^}]*\})/)
          .map((part, index) =>
            index % 2
              ? part
              : part
                  .replace(/\/\/.*|\/\*[^]*?\*\//g, '')
                  .replace(/\s+/g, ' ')
                  .replace(/ ?(\W) ?/g, '$1')
          )
          .join('')
      )
    }
  }
}

async function task(text, fn) {
  let start = Date.now()
  let result = await fn()
  let ms = Date.now() - start
  process.stdout.write(
    pico.green('✔') + ' ' + text + ' ' + pico.gray(ms + ' ms') + '\n'
  )
  return result
}

// Steps

async function cleanDist() {
  await rm(DIST, { force: true, recursive: true })
  await mkdir(DIST)
}

async function loadVisited() {
  let countries = Object.keys(JSON.parse(await readFile(COUNTRIES)))
  let cities = Object.keys(JSON.parse(await readFile(CITIES)))
  return { cities, countries }
}

async function copyImages() {
  let images = {}
  let from = await globby(join(SRC, '**', '*.{webp,avif,ico,png,jpg,svg,woff2}'))
  await Promise.all(
    from.map(async file => {
      let name = basename(file)
      if (!file.endsWith('favicon.ico') && !file.endsWith('andreysitnik.jpg')) {
        let hash = await hashFile(file)
        let ext = extname(name)
        name = basename(file, ext) + '.' + hash + ext
      }
      images[file] = name
      await copyFile(file, join(DIST, name))
    })
  )
  return images
}

async function copyFunding() {
  await copyFile(join(SRC, 'funding.json'), join(DIST, 'funding.json'))
}

async function compileStyles() {
  let from = join(SRC, 'index.css')
  let sss = await readFile(from)
  let { options, plugins } = await postcssLoadConfig()
  let result = await postcss(plugins).process(sss + feedStyles(), {
    ...options,
    from,
    map: false
  })
  for (let warn of result.warnings()) {
    process.stderr.write(pico.yellow(warn.toString()) + '\n')
  }
  return [result.css]
}

async function compileScripts(images) {
  let plugins = [minifyShaders(), nodeResolve(), rollupCommonJS(), terser()]
  let mapFile = images[join(SRC, 'earth', 'map.webp')]
  let hereFile = images[join(SRC, 'earth', 'here.webp')]
  let [indexBundle, workerBundle] = await Promise.all([
    rollup({ input: join(SRC, 'index.js'), plugins }),
    rollup({ input: join(SRC, 'earth', 'worker.js'), plugins })
  ])
  let [indexOutput, workerOutput] = await Promise.all([
    indexBundle.generate({ format: 'iife', strict: false }),
    workerBundle.generate({ format: 'iife', strict: false })
  ])

  let worker = workerOutput.output[0].code.trim()
  worker = transformSync(worker, { plugins: [stripDebug] }).code
  worker = (await minify(worker, { sourceMap: false })).code
  let workerHash = createHash('sha1').update(worker).digest('hex').slice(0, 8)
  let workerFile = `worker.${workerHash}.js`

  let js = indexOutput.output[0].code
    .trim()
    .replace(/}\(\);$/, '}()')
    .replace(/\w+\("\[as=script]"\)\.href/, `"/${workerFile}"`)
    .replace(/\w+\("[^"]+\[href\*=map]"\)\.href/, `"/${mapFile}"`)
    .replace(/\w+\("[^"]+\[href\*=here]"\)\.href/, `"/${hereFile}"`)

  await writeFile(join(DIST, workerFile), worker)
  return js
}

async function compileHtml(visited, location, feed, js, css, images) {
  let pugFile = join(SRC, 'index.pug')
  let pugFn = pug.compile((await readFile(pugFile)).toString(), {
    filename: pugFile
  })
  let pages = Object.fromEntries(
    await Promise.all(
      LANGS.map(async lang => {
        let file = await readFile(join(SRC, lang, 'page.json'))
        return [lang, JSON.parse(file.toString())]
      })
    )
  )
  let languages = ['en', 'es', 'ca', 'ru'].map(lang => ({
    lang,
    name: pages[lang].name
  }))
  await Promise.all(
    LANGS.map(async lang => {
      function pluralize(count, one, other, few) {
        let form = new Intl.PluralRules(lang).select(count)
        if (form === 'one') {
          return one
        } else if (form === 'few') {
          return few
        } else {
          return other
        }
      }
      let html = pugFn({
        feed: feed[lang],
        lang,
        languages,
        location,
        pluralize,
        t: pages[lang],
        visited
      })

      html = posthtml()
        .use(htmlCompressor(js, images, css))
        .process(html.toString(), { sync: true }).html

      await mkdir(join(DIST, lang))
      let file = join(DIST, lang, 'index.html')
      await writeFile(file, html)
    })
  )
}

async function updateCSP(js, css) {
  let nginx = await readFile(NGINX)
  nginx = nginx
    .toString()
    .replace(/(style-src 'sha256-)[^']+'/g, `$1${sha256(css)}'`)
    .replace(/(script-src 'sha256-)[^']+'/g, `$1${sha256(js)}'`)
  await writeFile(NGINX, nginx)
}

function linkFonts(css, images) {
  return css.replace(/url\(["']?\.\/([^"')]+\.woff2)["']?\)/g, (_, name) => {
    let file = Object.keys(images).find(i => basename(i) === name)
    if (!file) throw new MyError(`Unknown font ${name}`)
    return `url(/${images[file]})`
  })
}

async function build() {
  let [visited, feed] = await Promise.all([
    task('Load visited countries', () => loadVisited()),
    task('Load feed', () => loadFeed()),
    task('Clean dist/', () => cleanDist())
  ])
  let [[rawCss], images] = await Promise.all([
    task('Compile styles', () => compileStyles()),
    task('Copy images', () => copyImages()),
    task('Copy funding.json', () => copyFunding())
  ])
  let css = linkFonts(rawCss, images)
  let js = await task('Bundle scripts', () => compileScripts(images))
  await Promise.all([
    task('Compile HTML', () =>
      compileHtml(visited, LOCATION, feed, js, css, images)
    ),
    task('Update nginx.conf', () => updateCSP(js, css))
  ])
}

build().catch(MyError.print)
