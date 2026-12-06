export default [
  {
    text:
      'Несколько моих инструментов для создания сайтов стали ' +
      'индустриальными стандартами. ' +
      'Мои пакеты дают {npm-share:ai} всех загрузок npm.'
  },
  {
    links: [
      {
        art: 'postcss',
        color: 'oklch(0.59 0.21 34)',
        note: '{npm:postcss} загрузок в месяц',
        title: 'PostCSS',
        url: 'https://postcss.org/'
      },
      {
        art: 'nanoid',
        color: 'oklch(0.93 0.19 126)',
        note: '{npm:nanoid} загрузок в месяц',
        title: 'Nano ID',
        url: 'https://github.com/ai/nanoid'
      },
      {
        art: 'browserslist',
        color: 'oklch(0.88 0.17 93)',
        note: '{npm:browserslist} загрузок в месяц',
        title: 'Браузерслист',
        url: 'https://browsersl.ist/'
      },
      {
        art: 'autoprefixer',
        color: 'oklch(0.59 0.2 27)',
        note: '{npm:autoprefixer} загрузок в месяц',
        title: 'Автопрефиксер',
        url: 'https://github.com/postcss/autoprefixer'
      },
      {
        art: 'nanostores',
        color: 'oklch(0 0 0)',
        note: '{npm:nanostores} загрузок в месяц',
        title: 'Nano Stores',
        url: 'https://nanostores.net/'
      },
      {
        art: 'size-limit',
        color: 'oklch(0.87 0.18 94)',
        note: '{npm:size-limit} загрузок в месяц',
        title: 'Size Limit',
        url: 'https://github.com/ai/size-limit'
      }
    ]
  },
  { space: true },
  {
    text:
      'Сейчас стараюсь с помощью принципов урбанизма исправить соцсети ' +
      'и вернуть контроль над ними обществу.'
  },
  {
    links: [
      {
        art: 'slowreader',
        color: 'oklch(0.61 0.18 44)',
        cover: 'slowreader-photo',
        note: 'Вылечи ленту',
        title: 'Спокойная Читалка',
        url: 'https://slowreader.app/'
      }
    ]
  },
  { space: true },
  {
    art: 'evilmartians',
    hover: ['evil-tbilisians', 'cat-martians', 'evil-hunters'],
    text:
      '[Работаю](me) уже {years:2010-08-29} ' +
      'в [**Злых марсианах**](company) — бутик-консалтинге разработки. ' +
      'Я principal engineer: руковожу 15 сотрудниками ' +
      'и был тимлидом множества крупных проектов.',
    urls: {
      company: 'https://evilmartians.com/',
      me: 'https://evilmartians.com/martians/andrey-sitnik'
    }
  },
  {
    links: [
      {
        color: 'oklch(0.196 0.015 267)',
        cover: 'akeero',
        note: 'Пример: совместный редактор схем безопасности AWS для Akeero',
        url: 'https://evilmartians.com/chronicles/collaborative-real-time-security-logux-for-akeero'
      }
    ]
  },
  { space: true },
  {
    text:
      'Вместе с другими продвинул OKLCH — генерацию палитр ' +
      'по математическим принципам — в современную разработку.'
  },
  {
    links: [
      {
        color: 'oklch(0.962 0.003 286)',
        cover: 'oklch',
        note: 'Первый массовый инструмент для дизайнеров и разработчиков',
        url: 'https://oklch.com/'
      },
      {
        color: 'oklch(0 0 0)',
        cover: 'oklch-in-css',
        note: 'Первое подробное руководство для создателей сайтов',
        url: {
          en: 'https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl',
          ru: 'https://web-standards.ru/articles/oklch-in-css-why-quit-rgb-hsl/'
        }
      }
    ]
  },
  { space: true },
  { photo: true, text: 'Мои соцсети:' },
  {
    links: [
      {
        art: 'mastodon',
        color: 'oklch(0.59 0.22 277)',
        me: true,
        note: { en: '@sitnik_en', ru: '@sitnik_ru' },
        title: 'Мастодон',
        url: {
          en: 'https://mastodon.social/@sitnik_en',
          ru: 'https://mastodon.social/@sitnik_ru'
        }
      },
      {
        art: 'bluesky',
        color: 'oklch(0.63 0.2 255)',
        me: true,
        note: { en: '@en.sitnik.es', ru: '@ru.sitnik.es' },
        title: 'Блюскай',
        url: {
          en: 'https://bsky.app/profile/en.sitnik.es',
          ru: 'https://bsky.app/profile/ru.sitnik.es'
        }
      },
      {
        art: 'twitter',
        color: 'oklch(0.67 0.16 246)',
        me: true,
        note: { en: '@andreysitnik', ru: '@andrey_sitnik' },
        title: 'Твиттер',
        url: {
          en: 'https://twitter.com/andreysitnik',
          ru: 'https://twitter.com/andrey_sitnik'
        }
      }
    ],
    tiles: true
  }
]
