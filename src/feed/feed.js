export default [
  {
    text:
      'Несколько моих инструментов стали стандартами веб-разработки. ' +
      'Мои пакеты — **{npm-share:ai}** всех загрузок npm.'
  },
  {
    links: [
      {
        art: 'projects/postcss',
        color: 'oklch(0.59 0.21 34)',
        note: '**{npm:postcss}** загрузок в месяц',
        postcss: true,
        title: 'PostCSS',
        url: 'https://postcss.org/'
      },
      {
        art: 'projects/nanoid',
        color: 'oklch(0.93 0.19 126)',
        note: '**{npm:nanoid}** загрузок в месяц',
        title: 'Nano ID',
        url: 'https://github.com/ai/nanoid'
      },
      {
        art: 'projects/browserslist',
        color: 'oklch(0.88 0.17 93)',
        note: '**{npm:browserslist}** загрузок в месяц',
        title: 'Браузерслист',
        url: 'https://browsersl.ist/'
      },
      {
        art: 'projects/autoprefixer',
        color: 'oklch(0.59 0.2 27)',
        note: '**{npm:autoprefixer}** загрузок в месяц',
        title: 'Автопрефиксер',
        url: 'https://github.com/postcss/autoprefixer'
      },
      {
        art: 'projects/nanostores',
        color: 'oklch(0 0 0)',
        nanostores: true,
        note: '**{npm:nanostores}** загрузок в месяц',
        title: 'Nano Stores',
        url: 'https://nanostores.net/'
      },
      {
        art: 'projects/size-limit',
        color: 'oklch(0.87 0.18 94)',
        note: '**{npm:size-limit}** загрузок в месяц',
        title: 'Size Limit',
        url: 'https://github.com/ai/size-limit'
      }
    ]
  },
  {
    art: 'social/github',
    link: 'https://github.com/ai/',
    me: true,
    stats: [
      '**{npm-stars:ai}** звёзд',
      '**{github-followers:ai}** подписчиков'
    ],
    text:
      'Занимаюсь **опенсорсом** уже *{years:2004-10-03}*. ' +
      'В **Википедии** — *{years:2005-04-19}*, ' +
      'был [администратором](wikipedia) русского раздела.',
    title: 'Гитхаб',
    urls: {
      wikipedia:
        'https://ru.wikipedia.org/wiki/%D0%A3%D1%87%D0%B0%D1%81%D1%82%D0%BD%D0%B8%D0%BA:A.I.'
    }
  },
  { space: true },
  {
    text:
      'Сейчас стараюсь с помощью принципов **урбанизма** ' +
      '**исправить соцсети** и вернуть контроль над ними обществу.'
  },
  {
    links: [
      {
        art: 'projects/slowreader',
        color: 'oklch(0.61 0.18 44)',
        cover: 'projects/slowreader-photo',
        note: 'Освободи ленту',
        title: 'Спокойная Читалка',
        url: 'https://slowreader.app/'
      }
    ]
  },
  { space: true },
  {
    martians: true,
    text:
      '[Работаю](me) уже *{years:2010-08-29}* ' +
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
        accent: 'oklch(0.859 0.116 214.3)',
        color: 'oklch(0.196 0.015 267)',
        cover: 'posts/akeero',
        note: 'Пример: совместный редактор схем безопасности AWS для Akeero',
        url: 'https://evilmartians.com/chronicles/collaborative-real-time-security-logux-for-akeero'
      }
    ]
  },
  { space: true },
  {
    text: 'Сейчас пытаюсь сделать **ревью работы агентов** более осмысленным.'
  },
  {
    links: [
      {
        art: 'projects/martian-explainer',
        background: 'oklch(0.932 0.06 326.9)',
        color: 'oklch(0.932 0.06 326.9)',
        note: 'Ревью решений, а не кода',
        title: 'Martian Explainer',
        url: 'https://github.com/evilmartians/martian-explainer'
      }
    ]
  },
  { space: true },
  {
    text:
      'Уже *{years:2024-05-23}* занимаюсь защитой от **supply chain attack** ' +
      'и [продвижением Dev Container](thread).',
    urls: {
      thread:
        'https://x.com/search?q=from%3Asitnikcode%20dev%20container&src=typed_query&f=top'
    }
  },
  {
    links: [
      {
        accent: 'oklch(0.894 0.167 95.4)',
        color: 'oklch(0 0 0)',
        cover: 'posts/npm-release',
        note: 'Статья и скилл для ИИ-агентов о безопасном релизе npm-пакетов',
        url: 'https://evilmartians.com/chronicles/the-secure-way-to-release-an-npm-package'
      },
      {
        art: 'projects/multiocular',
        color: 'oklch(0 0 0)',
        note: 'Ревью кода зависимостей',
        title: 'Multiocular',
        url: 'https://github.com/ai/multiocular'
      },
      {
        note: 'Зависимости → Dev Container → CI → Docker → сервер → браузер',
        title: 'Как я защищаю мои проекты',
        url: 'https://github.com/hplush/slowreader/blob/main/docs/development/supply-chain.md'
      },
      {
        note: 'Минимизация → изоляция → контроль обновлений → ревью',
        title: 'Тред о системной защите',
        url: {
          en: 'https://x.com/sitnikcode/status/2057116944092819572',
          ru: 'https://mastodon.social/@sitnik_ru/116607188633079426'
        }
      }
    ]
  },
  { space: true },
  {
    text:
      'Уже *{years:2018-06-22}* занимаюсь ' +
      '**CRDT, sync engine и local-first**.'
  },
  {
    links: [
      {
        art: 'projects/logux',
        color: 'oklch(0.78 0.16 73)',
        description:
          'Мой гибкий фреймворк для sync engine, использую во многих проектах',
        note: '**{npm:@logux/core}** загрузок в месяц',
        title: 'Logux',
        url: 'https://logux.org/'
      },
      {
        color: 'oklch(0 0 0)',
        cover: 'talks/crdt-podcast',
        langs: ['ru'],
        note: 'Подкаст о будущем фронтенда: от запросов к движкам синхронизации',
        url: 'https://www.youtube.com/watch?v=-57r5AARRgY'
      },
      {
        color: 'oklch(0 0 0)',
        cover: 'talks/crdt',
        extra: {
          title: 'Слайды',
          url: 'https://slides.com/ai/crdt'
        },
        langs: ['ca', 'en', 'es'],
        note: 'Что такое CRDT, зачем они веб-приложениям и где их пределы',
        url: 'https://www.youtube.com/watch?v=JqsAw_3JDII'
      }
    ]
  },
  { space: true },
  {
    text:
      'Вместе с другими продвинул **OKLCH** — генерацию палитр ' +
      'по математическим принципам — в современную разработку.'
  },
  {
    links: [
      {
        color: 'oklch(0.962 0.003 286)',
        cover: 'projects/oklch',
        note: 'Первый массовый инструмент для дизайнеров и разработчиков',
        url: 'https://oklch.com/'
      },
      {
        color: 'oklch(0 0 0)',
        cover: 'posts/oklch-in-css',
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
        art: 'social/mastodon',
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
        art: 'social/bluesky',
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
        art: 'social/twitter',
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
  },
  { space: true },
  {
    text:
      'Поддерживаю [**секс-позитивизм**](wiki) и **кинки-культуру**. ' +
      'Веду **#sitnikfriday** — эстетичную эротику про мужчин и женщин — ' +
      'в [Телеграме](telegram), [Мастодоне](mastodon) и [Блюскае](bluesky).',
    hideInUS: ['en'],
    icons: {
      bluesky: 'social/bluesky',
      mastodon: 'social/mastodon',
      telegram: 'social/telegram'
    },
    urls: {
      bluesky: 'https://bsky.app/profile/friday.sitnik.es',
      mastodon: 'https://mastodon.social/@sitnikfriday',
      telegram: 'https://t.me/sitnikfriday',
      wiki: {
        ca: 'https://en.wikipedia.org/wiki/Sex-positive_movement',
        en: 'https://en.wikipedia.org/wiki/Sex-positive_movement',
        es: 'https://es.wikipedia.org/wiki/Movimiento_prosexo',
        ru: 'https://ru.wikipedia.org/wiki/%D0%A1%D0%B5%D0%BA%D1%81-%D0%BF%D0%BE%D0%B7%D0%B8%D1%82%D0%B8%D0%B2%D0%BD%D0%BE%D0%B5_%D0%B4%D0%B2%D0%B8%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5'
      }
    }
  },
  {
    links: [
      {
        art: 'projects/sitnikfriday',
        color: 'oklch(0.22 0.07 318)',
        picture: true,
        title: 'Интервью про идеи, стоящие за #sitnikfriday',
        url: {
          ca: 'https://skillbox-ru.translate.goog/media/code/andrey-sitnik-o-sekspozitivizme-bdsm-i-pyatnichnykh-nyudsakh/?_x_tr_sl=ru&_x_tr_tl=ca&_x_tr_hl=ca',
          en: 'https://skillbox-ru.translate.goog/media/code/andrey-sitnik-o-sekspozitivizme-bdsm-i-pyatnichnykh-nyudsakh/?_x_tr_sl=ru&_x_tr_tl=en&_x_tr_hl=en',
          es: 'https://skillbox-ru.translate.goog/media/code/andrey-sitnik-o-sekspozitivizme-bdsm-i-pyatnichnykh-nyudsakh/?_x_tr_sl=ru&_x_tr_tl=es&_x_tr_hl=es',
          ru: 'https://skillbox.ru/media/code/andrey-sitnik-o-sekspozitivizme-bdsm-i-pyatnichnykh-nyudsakh/'
        }
      },
      {
        art: 'posts/nude',
        color: 'oklch(0.58 0.09 64)',
        langs: ['ru'],
        note: 'Моя попытка снизить межгендерный конфликт',
        picture: true,
        title: 'Тред про мужское ню',
        url: 'https://x.com/jsunderhood/status/1162273172290334724'
      }
    ]
  },
  { space: true },
  {
    text:
      'Интересуюсь **редкими языками и письменностями** ' +
      'и\u00A0пишу\u00A0ими\u00A0хной\u00A0на\u00A0коже.'
  },
  {
    links: [
      {
        art: 'projects/linguopunk',
        artPosition: '50% 50%',
        color: 'oklch(0.83 0.16 94)',
        note: 'Необычные письменности и факты о языках',
        picture: true,
        title: 'Лингвопанк',
        url: {
          en: 'https://x.com/linguopunk',
          ru: 'https://x.com/linguopunk_ru'
        }
      },
      {
        gallery: [
          'henna/master',
          'henna/letters',
          'henna/georgian',
          'henna/kufic',
          'henna/shelter',
          'henna/newyear'
        ],
        icon: 'social/instagram',
        me: true,
        title: 'Инстаграм',
        url: 'https://www.instagram.com/sitnikandrey/'
      }
    ]
  },
  { space: true },
  {
    text:
      'Выступал на [**90+ конференциях**](events) и в **интервью**, где рассказывал на английском и русском ' +
      'про приватность, цифровое разнообразие и свои проекты.',
    urls: {
      events: 'https://evilmartians.com/martians/andrey-sitnik#events'
    }
  },
  {
    links: [
      {
        color: 'oklch(0 0 0)',
        cover: 'talks/privacy',
        extra: {
          title: 'Слайды',
          url: 'https://slides.com/ai/privacy'
        },
        note: 'Почему приватность — задача разработчиков и как сделать сайт без\u00A0GDPR-попапа',
        url: {
          en: 'https://www.youtube.com/watch?v=jruS1S_63qc',
          ru: 'https://www.youtube.com/live/oQXUtMb-lW0?t=14876s'
        }
      },
      {
        color: 'oklch(0.96 0 0)',
        cover: 'talks/globalization',
        langs: ['ca', 'en', 'es'],
        note: 'Интервью для Google о цифровом разнообразии в вебе',
        url: 'https://www.youtube.com/watch?v=F2N-evGOcxc'
      },
      {
        color: 'oklch(0.25 0.03 190)',
        cover: 'talks/myobrecheny',
        langs: ['ru'],
        note: 'Подкаст о цензуре и IT-монополиях',
        url: 'https://www.youtube.com/watch?v=Oqt3OwZlhNg'
      },
      {
        color: 'oklch(0.22 0 0)',
        cover: 'talks/devtools',
        langs: ['ca', 'en', 'es'],
        note: 'Подкаст об истории PostCSS, будущем CSS, OKLCH и распределённых приложениях',
        url: 'https://www.youtube.com/watch?v=R9f3qOpJYXg'
      },
      {
        color: 'oklch(0.22 0 0)',
        cover: 'talks/razrabs',
        langs: ['ru'],
        note: 'Как научиться влиять на фронтенд',
        url: 'https://www.youtube.com/watch?v=ADMb__u7roQ'
      },
      {
        color: 'oklch(0.25 0.07 297)',
        cover: 'talks/opensource',
        extra: {
          title: 'Слайды',
          url: 'https://slides.com/ai/frontend-is-dying'
        },
        langs: ['ru'],
        note: 'Продвижение опенсорс-проектов',
        url: 'https://www.youtube.com/watch?v=SbgqR79nPd0'
      },
      {
        color: 'oklch(0.42 0.15 268)',
        cover: 'talks/senor-developer',
        langs: ['ca', 'en', 'es'],
        note: 'Подкаст про PostCSS и опенсорс',
        url: 'https://www.youtube.com/watch?v=5cIWDIJdJnI'
      }
    ]
  },
  { space: true },
  {
    text: 'Пишу **статьи** и треды о разработке, опенсорсе и своих экспериментах.'
  },
  {
    links: [
      {
        accent: 'oklch(0 0 0)',
        color: 'oklch(0.652 0.184 37.1)',
        cover: 'posts/favicon',
        note: 'Фавиконки в 2026 году: три файла для большинства задач',
        url: 'https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs'
      },
      {
        accent: 'oklch(1 0 0)',
        color: 'oklch(0.506 0.167 37.6)',
        cover: 'posts/postcss',
        note: 'Чему мы научились, создавая PostCSS',
        url: 'https://evilmartians.com/chronicles/what-we-learned-from-creating-postcss'
      },
      {
        accent: 'oklch(0.96 0.032 201.4)',
        color: 'oklch(0.069 0.008 284.1)',
        cover: 'posts/space',
        note: 'Чему я научился как разработчик у аварий в космосе',
        url: 'https://evilmartians.com/chronicles/what-i-learned-as-a-developer-from-accidents-in-space'
      },
      {
        accent: 'oklch(0.821 0.132 98.1)',
        color: 'oklch(0.253 0.021 76.4)',
        cover: 'posts/sabbath',
        note: 'Как месяц без компьютеров изменил меня',
        url: {
          en: 'https://evilmartians.com/chronicles/how-a-month-without-computers-changed-me',
          ru: 'https://habr.com/ru/articles/232789/'
        }
      },
      {
        color: 'oklch(0.22 0.08 23)',
        cover: 'posts/usa',
        langs: ['ru'],
        note: 'Почему мы уехали из США и какие о ней есть заблуждения',
        url: 'https://x.com/andrey_sitnik/status/1406938083975647233'
      },
      {
        color: 'oklch(0.22 0.02 66)',
        cover: 'posts/sailing',
        langs: ['ru'],
        note: 'Как я 9 дней был матросом на копии парусника 18 века',
        url: 'https://vas3k.club/post/27713/'
      }
    ]
  },
  { space: true },
  {
    text:
      'С гордостью пользуюсь **Linux и GNOME** ' +
      'на [ноутбуке Framework](framework).',
    urls: {
      framework: {
        en: 'https://mastodon.social/@sitnik_en/111812867325889952',
        ru: 'https://mastodon.social/@sitnik_ru/111810250962943603'
      }
    }
  },
  {
    links: [
      {
        color: 'oklch(0.25 0.01 250)',
        cover: 'posts/framework',
        note: 'Почему я выбрал Framework 13',
        url: {
          en: 'https://mastodon.social/@sitnik_en/111812867325889952',
          ru: 'https://mastodon.social/@sitnik_ru/111810250962943603'
        }
      },
      {
        color: 'oklch(0.97 0 0)',
        cover: 'projects/universal-layout',
        coverRatio: '1584 / 564',
        note: 'Моя раскладка: знаки препинания не зависят от языка',
        url: 'https://github.com/ai/universal-layout'
      },
      {
        art: 'projects/fedora',
        color: 'oklch(0.68 0.11 241)',
        note: 'Настройка GNOME, терминал, Dev\u00A0Container',
        title: 'Настройки Линукса',
        url: 'https://github.com/ai/env/blob/main/Install.md'
      },
      {
        art: 'projects/gnome',
        color: 'oklch(0.62 0.12 254)',
        note: '**{gnome:iskin}** установок',
        title: 'Расширения GNOME',
        url: 'https://extensions.gnome.org/accounts/profile/iskin'
      }
    ]
  },
  { space: true },
  {
    donate: 'Поддержать на Гитхабе',
    text: 'Нравится, что я делаю для свободного интернета?'
  }
]
