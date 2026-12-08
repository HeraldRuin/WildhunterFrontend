const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
}

const ACCUSATIVE_BY_SLUG: Record<string, string> = {
  los: 'лося',
  kaban: 'кабана',
  kosulya: 'косулю',
  'kosulya-evropeyskaya': 'европейскую косулю',
  zayats: 'зайца',
  lisitsa: 'лисицу',
  maral: 'марала',
  olen: 'оленя',
  'olen-blagorodnyy': 'благородного оленя',
  'olen-pyatnistyy': 'пятнистого оленя',
  tur: 'тура',
  'kavkazskiy-tur': 'кавказского тура',
  'dagestanskiy-tur': 'дагестанского тура',
  utka: 'утку',
}

const BIOLOGY_BY_SLUG: Record<string, string> = {
  los: 'Лось — самый крупный представитель оленьих в России. Трофеем считают рога: размах, число отростков и симметрию. Зверь держится в лесных и заболоченных угодьях, активен на зорях и в период гона.',
  kaban: 'Дикий кабан — сильный всеядный зверь. Трофей секача — клыки. Днём кабан лежит в густых угодьях, на кормёжку выходит в сумерках и ночью, летом часто на поля, зимой — к подкормке.',
  kosulya: 'Косуля — небольшой олень лесных опушек и перелесков. Трофеем самца служат рога. Охота чаще идёт с подхода, с вышки и на гону, когда зверь выходит к полям и солонцам.',
  'kosulya-evropeyskaya': 'Европейская косуля держится по опушкам, перелескам и полям. Трофейные качества самца определяют рога. Охота ведётся с подхода, с вышки и в период гона.',
  zayats: 'Заяц — объект ружейной охоты в полях, перелесках и по снегу. Добывают его с подхода, загоном и с гончими. Трофеем служит сама добыча, а сезон зависит от региона.',
  lisitsa: 'Лисица — хищник, которого добывают с гончими, с подхода и у нор. Охота требует знания угодий и осторожного подхода: зверь осторожен и хорошо пользуется слухом.',
  maral: 'Марал — крупный олень горной тайги. Главный трофей — рога. Охота идёт в горах, с подхода и в период рева, и требует хорошей физической подготовки.',
  olen: 'Олень — трофейное копытное лесных и вольерных угодий. Чаще добывают благородного и пятнистого оленя; главный трофей — рога. Охота идёт с подхода, с вышки, загоном и в сезон рева.',
  'olen-blagorodnyy': 'Благородный олень ценится за рога. Охота проходит в лесных угодьях с подхода, загоном и на реву, когда самец отзывается на голос.',
  'olen-pyatnistyy': 'Пятнистый олень обитает в лесных и вольерных угодьях. Трофеем служат рога. Охота возможна с подхода, с вышки и загоном — по правилам конкретного хозяйства.',
  tur: 'Кавказский тур — горный козёл высокогорий Северного Кавказа. Трофеем считают рога: длину, толщину и форму. Охота идёт с подхода в экспедиционном формате и требует хорошей физической подготовки.',
  'kavkazskiy-tur': 'Кавказский тур — горный козёл высокогорий Северного Кавказа. Трофеем считают рога: длину, толщину и форму. Охота идёт с подхода в экспедиционном формате и требует хорошей физической подготовки.',
  'dagestanskiy-tur': 'Дагестанский тур ценится крупными рогами. Охота проходит в высокогорье с подхода и требует серьёзной физической подготовки и горного снаряжения.',
  utka: 'Утка — водоплавающая дичь пролёта и гнездовых угодий. Охота идёт из скрадка, с манными и на перелётах. Сроки весеннего и осеннего сезона задаёт регион.',
}

const FALLBACK_IMAGE_BY_SLUG: Record<string, string> = {
  los: '/images/blog/okhota-na-losya.jpg',
  kosulya: '/images/blog/okhota-na-kosulyu.jpg',
  'kosulya-evropeyskaya': '/images/blog/okhota-na-kosulyu.jpg',
  kaban: '/images/blog/okhota-na-kabana.webp',
  olen: '/images/blog/okhota-na-olenya.jpg',
  'olen-blagorodnyy': '/images/blog/okhota-na-olenya.jpg',
  'olen-pyatnistyy': '/images/blog/okhota-na-olenya.jpg',
  tur: '/images/blog/okhota-na-tura.jpg',
  'kavkazskiy-tur': '/images/blog/okhota-na-tura.jpg',
  'dagestanskiy-tur': '/images/blog/okhota-na-tura.jpg',
}

export function animalSlug(title: string) {
  return title
    .trim()
    .toLocaleLowerCase('ru')
    .split('')
    .map(char => CYRILLIC_TO_LATIN[char] ?? char)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function animalAccusative(title: string) {
  return ACCUSATIVE_BY_SLUG[animalSlug(title)] ?? title.toLocaleLowerCase('ru')
}

export function animalHuntHeading(title: string) {
  return `Охота на ${animalAccusative(title)}`
}

export function animalBiology(title: string) {
  const slug = animalSlug(title)
  return BIOLOGY_BY_SLUG[slug]
    ?? `Охота на ${animalAccusative(title)} собрана по хозяйствам, где этот вид есть в предложении. Трофейные качества зависят от возраста зверя и биотехнии конкретного угодья.`
}

export function animalFallbackImage(title: string) {
  return FALLBACK_IMAGE_BY_SLUG[animalSlug(title)] ?? '/images/blog/ohotnichii-tury.jpg'
}

export function animalBlogSlug(title: string) {
  return `okhota-na-${animalSlug(title)}`
}

export function animalSlugFromBlogSlug(blogSlug: string) {
  const prefix = 'okhota-na-'
  if (!blogSlug.startsWith(prefix)) {
    return null
  }

  const animal = blogSlug.slice(prefix.length)
  return animal || null
}

const PAGE_PATH_BY_SLUG: Record<string, string> = {
  kaban: '/ohota-na-kabana/',
  kosulya: '/ohota-na-kosulyu/',
  'kosulya-evropeyskaya': '/ohota-na-kosulyu/',
  los: '/ohota-na-losya/',
  maral: '/ohota-na-marala/',
  olen: '/ohota-na-olenya/',
  'olen-blagorodnyy': '/ohota-na-olenya/',
  'olen-pyatnistyy': '/ohota-na-olenya/',
  tur: '/ohota-na-tura/',
  'kavkazskiy-tur': '/ohota-na-tura/',
  'dagestanskiy-tur': '/ohota-na-tura/',
}

/** Связанные slug каталога для одной посадочной страницы. */
export function speciesRelatedSlugs(pageSlug: string) {
  if (pageSlug === 'olen') {
    return ['olen', 'olen-blagorodnyy', 'olen-pyatnistyy']
  }

  if (pageSlug === 'kosulya') {
    return ['kosulya', 'kosulya-evropeyskaya']
  }

  if (pageSlug === 'tur') {
    return ['tur', 'kavkazskiy-tur', 'dagestanskiy-tur']
  }

  return [pageSlug]
}

export function animalPagePath(title: string) {
  const slug = animalSlug(title)
  return PAGE_PATH_BY_SLUG[slug] ?? `/ohota-na-${slug}/`
}

/** Если каталог животных ещё не пришёл с сервера. */
export const fallbackSpeciesTitles = [
  'Лось',
  'Кабан',
  'Косуля',
  'Косуля европейская',
  'Марал',
  'Олень',
  'Олень благородный',
  'Олень пятнистый',
  'Тур',
  // 'Заяц',
  // 'Лисица',
  // 'Утка',
]
