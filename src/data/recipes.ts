import categorySource from '../../upload/TARİF BERK - KATEGORİLİ.txt?raw'
import rankingSource from '../../upload/TARİF BERK - SIRALI.txt?raw'
import guideSource from '../../upload/TARİF BERK(3).txt?raw'
import { recipeImageEntries } from './recipeImages'

export type Recipe = {
  id: string
  slug: string
  rank: number | null
  name: string
  berkScore: number | null
  communityScore: number | null
  userScore: number | null
  communityRatingCount: number
  berkComment: string
  category: string
  programNumber: number
  programName: string
  description: string
  isNew: boolean
  hasDetailedRecipe: boolean
  ingredients: string[]
  instructions: string[]
  tips: string[]
  mixIns: string[]
  preparationTime?: string
  freezingTime?: string
  allergens: string[]
  tags: string[]
  sourceUrl?: string
  image: string | null
  imageAlt: string
  imageShared?: boolean
  verificationStatus: 'tested' | 'needs-test' | 'updating'
  verificationNote: string
  difficulty: 'Kolay' | 'Orta' | 'İleri'
  defaultServings: number
  capacityMl: number
  ingredientSections: IngredientSections
  baseRecipe: {
    title: string
    description: string
    ingredients: string[]
    instructions: string[]
  } | null
  servings: string
  equipment: string[]
  recipeOrigin: 'Eski tarif rehberi' | 'Frosti için standartlaştırıldı'
}

export type Ingredient = {
  id: string
  name: string
  metric: string
  household: string
  scalableAmount?: number
  scalableAmountMax?: number
  scalableUnit?: 'g' | 'ml' | 'adet'
  critical?: boolean
  substitutions?: Array<{ name: string; amount: string; impact: 'Düşük' | 'Orta' | 'Yüksek'; warning?: string }>
}

export type IngredientSections = {
  base: Ingredient[]
  aroma: Ingredient[]
  mixIn: Ingredient[]
  serving: Ingredient[]
}

export const programs = [
  ['Ice Cream', 'Sütlü Dondurma', 'Sütlü, kremsi ve klasik Frosti tarifleri'],
  ['Lite Ice Cream', 'Hafif Dondurma', 'Daha az yağlı, meyveli ve hafif seçenekler'],
  ['Sorbet', 'Sütsüz Meyve', 'Meyve ve şerbet bazlı ferah tarifler'],
  ['Gelato', 'İtalyan Usulü', 'Daha yoğun, kremamsı ve az hava içeren tarifler'],
  ['Frozen Yogurt', 'Donmuş Yoğurt', 'Yoğurt bazlı ekşi-tatlı dengesi'],
  ['Frappe', 'Buzlu Kahve', 'Kahve, süt ve buzla hazırlanan içecekler'],
  ['Slushie', 'Buzlaş', 'Meyve suyu ve buzla ferah tatlar'],
  ['Smoothie', 'Meyve/Süt Karışımı', 'Meyve, süt veya yoğurtla koyu içecekler'],
  ['Milkshake', 'Dondurma Bazlı', 'Dondurma, süt ve Mix-In ile yoğun içecekler'],
  ['Frozen Drink', 'Soğuk İçecek', 'Akışkan, buzlu ve hızlı içecekler'],
] as const

const spellingFixes: Array<[RegExp, string]> = [
  [/FIRIK/gi, 'Fıstık'], [/BADİMLİ/gi, 'Bademli'], [/PİŞMANYİELİ/gi, 'Pişmaniyeli'],
  [/TAḤIN/gi, 'Tahin'], [/KIZILIKLI/gi, 'Kızılcıklı'], [/DONURMA/gi, 'Dondurma'],
  [/AKCAAGACLI/gi, 'Akçaağaçlı'], [/ADACAYLI/gi, 'Adaçaylı'], [/CAYLI/gi, 'Çaylı'],
  [/SAFRANLI/gi, 'Safranlı'], [/PORTAKALLI/gi, 'Portakallı'], [/ELMALI/gi, 'Elmalı'], [/TARCINLI/gi, 'Tarçınlı'],
]

const fix = (value: string) => spellingFixes.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value).trim()
const titleCase = (value: string) => fix(value).toLocaleLowerCase('tr-TR').replace(/(^|\s|[-–/])\p{L}/gu, x => x.toLocaleUpperCase('tr-TR'))
const normalize = (value: string) => fix(value).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim()
const slugify = (value: string) => normalize(value).replace(/\s+/g, '-')

type GuideRecipe = { title: string; program: string; ingredients: string[]; instructions: string[]; tips: string[]; mixIns: string[] }
function parseGuide(): GuideRecipe[] {
  const result: GuideRecipe[] = []
  const sections = [...guideSource.matchAll(/={20,}\s*\n\s*(\d+)\.\s+([^\n]+?)\s+PROGRAMI\s*\n={20,}([\s\S]*?)(?=\n={20,}\s*\n\s*\d+\.|\n={20,}\s*\n\s*MİX-IN|$)/g)]
  for (const section of sections) {
    const program = fix(section[2])
    for (const block of section[3].matchAll(/---\s*([^\n]+?)\s*---\s*\n([\s\S]*?)(?=\n---|$)/g)) {
      const title = fix(block[1].replace(/\s*\((FAVORİ|PEANUT BUTTER|PISTACHIO|SALTED CARAMEL|VİRAL[^)]*)\)/gi, ''))
      const text = block[2].trim()
      const ingredientPart = text.match(/Malzemeler:\s*([\s\S]*?)(?=\nYapılışı:|\nAlt kısım:|$)/i)?.[1] ?? ''
      const ingredients = ingredientPart.split('\n').map(line => fix(line.replace(/^\s*-\s*/, ''))).filter(Boolean)
      const instructionPart = text.match(/Yapılışı:\s*([\s\S]*?)(?=\n(?:NOT|PÜF NOKTASI|Mix-In):|$)/i)?.[1] ?? ''
      const instructions = instructionPart.split(/\n+/).map(fix).filter(Boolean)
      const tip = text.match(/(?:NOT|PÜF NOKTASI):?\s*([\s\S]*?)(?=\nMix-In:|$)/i)?.[1]?.replace(/\n/g, ' ')
      const mix = text.match(/Mix-In:\s*([^\n]+)/i)?.[1]
      result.push({ title, program, ingredients, instructions, tips: tip ? [fix(tip)] : [], mixIns: mix ? [fix(mix)] : [] })
    }
  }
  return result
}

type Ranked = { order: number; name: string; program: string; score: number; comment: string }
function parseRanking(): Ranked[] {
  const entries: Ranked[] = []
  const rx = /-{20,}\s*\n\s*(\d+)\.\s+(.+?)\s+—\s+(\d+)\s*\n-{20,}\s*\nProgram:\s*([^\n]+)\s*\n([\s\S]*?)(?=\n-{20,}|\n={20,}|$)/g
  for (const match of rankingSource.matchAll(rx)) {
    const name = titleCase(match[2].replace(/\s*\((DONDURMA|GELATO|DONMUŞ YOĞURT)\)\s*$/i, ''))
    entries.push({ order: entries.length, name, score: Number(match[3]), program: fix(match[4]), comment: fix(match[5].replace(/\n/g, ' ')) })
  }
  const byKey = new Map<string, Ranked>()
  for (const item of entries) {
    const key = `${normalize(item.program)}:${normalize(item.name)}`
    if (item.name === 'Leblebili') item.score = 25
    if (item.name === 'Susamlı') item.score = 25
    if (normalize(item.name) === normalize('Fıstık Ezmesi-Reçelli')) item.score = 80
    byKey.set(key, item)
  }
  return [...byKey.values()]
}

type CategoryRow = { name: string; program: string; programNumber: number; isNew: boolean; description: string }
function parseCategories(): CategoryRow[] {
  const result: CategoryRow[] = []
  const sectionRx = /={20,}\s*\n\s*(\d+)\.\s+([A-ZİŞĞÜÖÇ ]+)\s*\([^\n]+\)\s*\n(?:[^\n]*\n)*?={20,}([\s\S]*?)(?=\n={20,}\s*\n\s*\d+\.|\n={20,}\s*\n\s*AYNI TAT|$)/g
  for (const section of categorySource.matchAll(sectionRx)) {
    const programNumber = Number(section[1])
    const program = programs[programNumber - 1]?.[0] ?? titleCase(section[2])
    for (const line of section[3].split('\n')) {
      const match = line.match(/^✓\s*\d+\.\s+(.+?)\s+—\s+(.+?)\s*$/)
      if (!match) continue
      const remainder = match[2]
      const isNew = /(^|\s)YENİ(\s|$)/.test(remainder)
      const description = remainder.replace(/^\s*(?:\d+|YENİ)\s*(?:—\s*)?/, '').replace(/\s*\[[^\]]+\]\s*$/, '')
      result.push({ name: titleCase(match[1]), program, programNumber, isNew, description: fix(description) })
    }
  }
  return result
}

const guides = parseGuide()
const ranked = parseRanking()
const categories = parseCategories()

const aliases: Record<string, string[]> = {
  'tuzlu karamelli': ['karamelli tuzlu'],
  'antep fistikli': ['fistikli'],
  'klasik italyan vanilya': ['klasik italyan vanilya'],
  'klasik': ['vanilyali'],
  'cikolata': ['cikolatali'],
  'cikolatali': ['cikolata', 'buzlu cikolata'],
}

function namesMatch(a: string, b: string) {
  const left = normalize(a).replace(/\b(dondurma|gelato|frappe|milkshake|smoothie|sorbe|slushie|donmus yogurt)\b/g, '').trim()
  const right = normalize(b).replace(/\b(dondurma|gelato|frappe|milkshake|smoothie|sorbe|slushie|donmus yogurt)\b/g, '').trim()
  return left === right || aliases[left]?.includes(right) || aliases[right]?.includes(left)
}
function programMatches(category: string, rankProgram: string) {
  const c = normalize(category).replace(/^sorbet$/, 'sorbe')
  const parts = normalize(rankProgram).split(' ')
  return normalize(rankProgram) === c || parts.includes(c) || normalize(rankProgram).includes(c)
}
function findRank(row: CategoryRow) {
  return ranked.find(item => programMatches(row.program, item.program) && namesMatch(row.name, item.name))
}
function findGuide(row: CategoryRow) {
  const exact = guides.find(item => normalize(item.program).includes(normalize(row.program)) && namesMatch(row.name, item.title))
  return exact ?? guides.find(item => namesMatch(row.name, item.title))
}
function tagsFor(name: string, ingredients: string[]) {
  const value = normalize(`${name} ${ingredients.join(' ')}`)
  const groups: Record<string, string[]> = {
    Karamel: ['karamel'], Kahve: ['kahve', 'espresso', 'mocha', 'tiramisu'], Çikolata: ['cikolata', 'kakao', 'oreo', 'brownie'],
    Meyve: ['muz', 'cilek', 'mango', 'kavun', 'karpuz', 'limon', 'visne', 'seftali', 'bogurtlen', 'ananas', 'uzum'],
  }
  return Object.entries(groups).filter(([, words]) => words.some(word => value.includes(word))).map(([tag]) => tag)
}
function allergensFor(ingredients: string[]) {
  const value = normalize(ingredients.join(' ')); const result: string[] = []
  if (/(sut|krema|yogurt|dondurma)/.test(value)) result.push('Süt')
  if (/(fistik|findik|badem|ceviz)/.test(value)) result.push('Sert kabuklu yemiş')
  if (/yumurta/.test(value)) result.push('Yumurta')
  if (/(biskuvi|brownie|kurabiye|un)/.test(value)) result.push('Gluten')
  return result
}

export const iceCreamBase = {
  title: 'Berk’in temel salepli süt bazı',
  description: 'Tüm Dondurma programı tariflerinin ortak tabanı. Aroma malzemeleri bu baz hazırlandıktan sonra eklenir.',
  ingredients: ['2 su bardağı (400 ml) tam yağlı süt', '4–5 yemek kaşığı (60–75 g) toz şeker', '1 tepeleme çay kaşığı saf toz salep', '1 küçük tutam tuz'],
  instructions: [
    'Salep ve şekeri küçük bir kâsede karıştır. Yarım su bardağı soğuk sütü azar azar ekleyip topaksız bir karışım elde et.',
    'Kalan sütü tencerede kaynamaya yaklaşana kadar ısıt. Salepli karışımı ince akışla eklerken sürekli çırp.',
    'Kısık ateşte, dibi tutmaması için karıştırarak 8–10 dakika pişir. Karışım kaşığın arkasını ince bir tabaka hâlinde kapladığında ocaktan al.',
    'Tarife ait aroma malzemesini belirtilen aşamada ekle; ardından bazı tamamen soğut.',
  ],
}

function flavorIngredient(name: string) {
  const n = normalize(name)
  if (/oreo/.test(n)) return '90 g Oreo bisküvi; 60 g ince çekilmiş, 30 g iri parçalanmış'
  if (/lotus/.test(n)) return '90 g Lotus Biscoff bisküvi veya speculoos; 60 g ince çekilmiş, 30 g iri parçalanmış'
  const fruits: Array<[RegExp, string]> = [
    [/ahududu|frambuaz/, 'ahududu'], [/bogurtlen/, 'böğürtlen'], [/karadut/, 'karadut'], [/dut/, 'dut'],
    [/yaban mersin/, 'yaban mersini'], [/kizilcik/, 'kızılcık'], [/kusburnu/, 'kuşburnu'], [/frenk uzum/, 'frenk üzümü'],
    [/bektasi uzum/, 'bektaşi üzümü'], [/kara uzum/, 'kara üzüm'], [/uzum/, 'üzüm'], [/ananas/, 'ananas'],
    [/armut/, 'armut'], [/ayva/, 'ayva'], [/elma/, 'elma'], [/erik/, 'erik'], [/incir/, 'incir'],
    [/kiraz/, 'kiraz'], [/kavun/, 'kavun'], [/karpuz/, 'karpuz'], [/muz/, 'olgun muz'], [/mandalina/, 'mandalina'],
    [/musmula/, 'muşmula'], [/alic/, 'alıç'], [/igde/, 'iğde'], [/hunnap/, 'hünnap'], [/hurma/, 'hurma'],
  ]
  const fruit = fruits.find(([pattern]) => pattern.test(n))?.[1]
  if (fruit) return `${/sorbe/.test(n) ? '450' : '220'} g ayıklanmış ${fruit} püresi`
  const infusions: Array<[RegExp, string]> = [
    [/adacayi/, '8–10 taze adaçayı yaprağı'], [/ihlamur/, '2 yemek kaşığı kurutulmuş ıhlamur'],
    [/yasemin cayi/, '2 tatlı kaşığı yasemin çayı'], [/melisa cayi/, '2 yemek kaşığı taze melisa yaprağı'],
    [/cayli/, '2 tatlı kaşığı demli çay yaprağı'], [/lavanta/, '1 çay kaşığı gıda tipi kuru lavanta'],
    [/safran/, '1 küçük tutam safran'], [/biberiye/, '1 küçük dal taze biberiye'],
    [/feslegen/, '8–10 taze fesleğen yaprağı'], [/aci biber/, '1 küçük acı kırmızı biber; çekirdekleri çıkarılmış ve çok ince doğranmış'],
    [/kakule/, '5 adet kakule tohumu; hafifçe ezilmiş'], [/tarcin/, '1 çay kaşığı toz tarçın'],
  ]
  const infusion = infusions.find(([pattern]) => pattern.test(n))?.[1]
  if (infusion) return infusion
  if (/(cikolata|kakao|brownie|oreo)/.test(n)) return '90 g eritilmiş bitter çikolata veya 25 g kakao'
  if (/(fistik|findik|badem|ceviz|susam|leblebi)/.test(n)) return `70 g ${name.replace(/li$/i, '').toLocaleLowerCase('tr-TR')} ezmesi veya ince çekilmiş hali`
  if (/(karamel|bal|recel|pekmez)/.test(n)) return `70 g ${name.toLocaleLowerCase('tr-TR')} lezzetini veren sos`
  if (/(kahve|espresso|mocha|tiramisu)/.test(n)) return '60 ml soğutulmuş espresso'
  if (/(vanilya|sade|klasik)/.test(n)) return '1 tatlı kaşığı vanilya özütü'
  if (/(tarçın|safran|lavanta|nane|feslegen|cay|matcha)/.test(n)) return `1–2 tatlı kaşığı ${name.toLocaleLowerCase('tr-TR')} aroması`
  if (/kaymak/.test(n)) return '120 g taze kaymak'
  if (/sakiz/.test(n)) return '2 küçük parça damla sakızı; 1 tatlı kaşığı şekerle ezilmiş'
  if (/pismaniye/.test(n)) return '60 g sade pişmaniye; küçük parçalara ayrılmış'
  if (/kadayif/.test(n)) return '70 g tereyağında kavrulmuş tel kadayıf'
  if (/patlamis misir/.test(n)) return '50 g sade patlamış mısır ve 1 yemek kaşığı karamel sosu'
  return `220 g ${name.toLocaleLowerCase('tr-TR')} için taze ana lezzet malzemesi`
}

function standardRecipe(name: string, program: string) {
  const flavor = flavorIngredient(name)
  const sharedFreeze = ['Karışımı Frosti haznesine aktar; MAX çizgisini geçme.', 'Kapağını kapatıp düz zeminde en az 20–24 saat dondur.', `Hazneyi cihaza takıp ${program} programını çalıştır. Doku kırıntılıysa 1 kez Re-Spin uygula.`]
  const byProgram: Record<string, { ingredients: string[]; instructions: string[]; preparationTime: string; freezingTime?: string; tips: string[] }> = {
    'Ice Cream': { ingredients: [...iceCreamBase.ingredients, flavor], instructions: [...iceCreamBase.instructions, ...sharedFreeze], preparationTime: '25 dk + soğutma', freezingTime: '20–24 saat', tips: ['Ana bazı buzdolabı sıcaklığına gelmeden dondurucuya koyma.', 'İlk çevrim sonrası doku kuru veya kırıntılıysa 1–2 yemek kaşığı soğuk süt ekleyip yalnızca bir kez Re-Spin yap.'] },
    'Lite Ice Cream': { ingredients: ['420 ml yarım yağlı pastörize süt', '200 g süzme yoğurt', '65 g bal veya toz şeker', flavor], instructions: ['Tüm malzemeleri pürüzsüz olana kadar blenderdan geçir.', ...sharedFreeze], preparationTime: '10 dk', freezingTime: '20–24 saat', tips: ['Daha yumuşak sonuç için ilk çevrimden sonra 1–2 yemek kaşığı süt ekleyip Re-Spin yap.'] },
    Sorbet: { ingredients: ['450 g meyve püresi', '150 ml içme suyu', '80 g toz şeker', '1 yemek kaşığı limon suyu', flavor], instructions: ['Şeker ve suyu karıştırarak erit, tamamen soğut.', 'Meyve, limon ve aroma malzemesiyle blenderdan geçir.', ...sharedFreeze], preparationTime: '15 dk', freezingTime: '20–24 saat', tips: ['Meyven çok tatlıysa şekeri 15–20 g azaltabilirsin.'] },
    Gelato: { ingredients: ['450 ml pastörize tam yağlı süt', '150 ml krema', '4 pastörize yumurta sarısı', '85 g toz şeker', flavor], instructions: ['Süt ve kremayı buhar çıkana kadar ısıt; kaynatma.', 'Yumurta sarısı ile şekeri çırp. Sıcak sütü azar azar ekleyerek ılıştır.', 'Karışımı tencereye alıp sürekli karıştırarak 82°C’ye getir; kaynatmadan ocaktan al.', 'Aroma malzemesini ekle, süz ve buz banyosunda hızla soğut.', ...sharedFreeze], preparationTime: '25 dk + soğutma', freezingTime: '20–24 saat', tips: ['Yumurta bazında termometre kullan; karışımı kaynatma.'] },
    'Frozen Yogurt': { ingredients: ['500 g süzme yoğurt', '120 ml pastörize süt', '70 g bal veya toz şeker', flavor], instructions: ['Tüm malzemeleri pürüzsüz olana kadar çırp.', ...sharedFreeze], preparationTime: '10 dk', freezingTime: '20–24 saat', tips: ['Yoğurdun suyu fazlaysa önce 30 dakika süz.'] },
    Frappe: { ingredients: ['60 ml soğutulmuş espresso', '280 ml pastörize süt', '180 g buz', '25 g toz şeker (yaklaşık 2 silme yemek kaşığı)', flavor], instructions: ['Tüm malzemeleri Frosti haznesine belirtilen sırayla ekle.', 'Frappe programını çalıştır.', 'Bekletmeden soğuk bardakta servis et.'], preparationTime: '5 dk', tips: ['Sıcak espressoyu doğrudan buzun üzerine dökmeden önce soğut.'] },
    Slushie: { ingredients: ['420 ml meyve suyu veya püre', '220 g buz', '45 g toz şeker (yaklaşık 3 yemek kaşığı)', flavor], instructions: ['Şekeri meyve suyu veya püre içinde tamamen eritip Frosti haznesine al.', 'Buzu ekle, MAX çizgisini geçme.', 'Slushie programını çalıştır ve hemen servis et.'], preparationTime: '7 dk', tips: ['Şeker, buz kristallerinin daha dengeli oluşmasına yardım eder.'] },
    Smoothie: { ingredients: ['250 g meyve', '280 ml pastörize süt veya yoğurt', '120 g buz', flavor], instructions: ['Tüm malzemeleri Frosti haznesine ekle.', 'Smoothie programını pürüzsüz olana kadar çalıştır.', 'Kıvam koyuysa 30–50 ml süt ekleyip kısa bir çevrim daha yap.'], preparationTime: '7 dk', tips: ['Donmuş meyve kullanıyorsan buz miktarını yarıya indir.'] },
    Milkshake: { ingredients: ['300 g vanilyalı dondurma', '250 ml pastörize süt', flavor], instructions: ['Dondurma, süt ve aroma malzemesini hazneye ekle.', 'Milkshake programını çalıştır.', 'Kıvamı bekletmeden kontrol edip servis et.'], preparationTime: '5 dk', tips: ['Parçalı Mix-In malzemesini ana çevrim bittikten sonra ekle.'] },
    'Frozen Drink': { ingredients: ['420 ml soğuk içecek veya meyve suyu', '220 g buz', '30 g toz şeker (yaklaşık 2 yemek kaşığı; içecek zaten şekerliyse ekleme)', flavor], instructions: ['Gerekiyorsa şekeri içeceğin küçük bir bölümünde tamamen eritip Frosti haznesinde kalan sıvıyla karıştır.', 'Buzu ekleyip Frozen Drink programını çalıştır.', 'Akışkan kıvama gelir gelmez servis et.'], preparationTime: '6 dk', tips: ['Gazlı içecek kullanıyorsan önce gazını azalt ve hazneyi aşırı doldurma.'] },
  }
  return byProgram[program] ?? byProgram['Ice Cream']
}

function expandGuideBase(program: string, ingredients: string[], instructions: string[]) {
  if (!ingredients.some(item => /taban/i.test(item))) return { ingredients, instructions }
  const bases: Record<string, { ingredients:string[]; instructions:string[] }> = {
    'Ice Cream': { ingredients:iceCreamBase.ingredients, instructions:iceCreamBase.instructions },
    Gelato: { ingredients:['450 ml pastörize tam yağlı süt','150 ml krema','4 pastörize yumurta sarısı','85 g toz şeker'], instructions:['Süt ve kremayı buhar çıkana kadar ısıt; kaynatma.','Yumurta sarısı ile şekeri çırp; sıcak sütü azar azar ekleyip tencereye geri al. Sürekli karıştırarak 82°C’ye getir ve ocaktan al.'] },
    'Lite Ice Cream': { ingredients:['420 ml yarım yağlı pastörize süt','200 g süzme yoğurt','65 g bal veya toz şeker'], instructions:['Süt, yoğurt ve tatlandırıcıyı pürüzsüz olana kadar karıştır.'] },
  }
  const base = bases[program] ?? { ingredients:standardRecipe('Klasik',program).ingredients.slice(0,-1), instructions:standardRecipe('Klasik',program).instructions.slice(0,2) }
  return { ingredients:[...base.ingredients,...ingredients.filter(item=>!/taban/i.test(item))], instructions:[...base.instructions,...instructions] }
}

function completeGuideInstructions(program: string, instructions: string[]) {
  if (!['Ice Cream', 'Lite Ice Cream', 'Sorbet', 'Gelato', 'Frozen Yogurt'].includes(program)) return instructions
  const text = normalize(instructions.join(' ')); const completed = [...instructions]
  if (!/(20 24 saat|24 saat)/.test(text)) completed.push('Karışımı Frosti haznesine aktar; MAX çizgisini geçmeden kapağı kapat ve hazneyi düz zeminde 20–24 saat dondur.')
  if (!text.includes(normalize(program))) completed.push(`Tamamen donmuş hazneyi cihaza tak ve ${program} programını çalıştır.`)
  if (!/re spin/.test(text)) completed.push('İlk çevrimden sonra dokuyu kontrol et. Kırıntılıysa 1–2 yemek kaşığı soğuk sıvı ekleyip bir kez Re-Spin uygula; ardından hemen servis et.')
  return completed
}

const dedupedRows = categories.filter((row, index, all) => index === all.findIndex(other => other.program === row.program && normalize(other.name) === normalize(row.name)))
dedupedRows.push({ name: 'Sütlü Karpuzlu Slushie', program: 'Slushie', programNumber: 7, isNew: false, description: 'Karpuz, süt ve bal ile daha yumuşak bir Slushie.' })

const forbiddenRecipe = (name: string) => /(?:patlamis misir|leblebi)/.test(normalize(name))
const cleanCopy = (value: string) => value
  .replace(/\b(?:Philips|Phillips)\s+espresso\b/gi, 'espresso')
  .replace(/Phillips espresso ile denenmiş, yenen en iyi dondurmalardan\.?/gi, 'Espresso aroması belirgin, yoğun ve sütlü bir yorum.')
  .replace(/Karamel \+ muz kombosu\. cevabı geldi\.?/gi, 'Karamelize muz ve sütlü bazın dengeli birleşimi.')
  .replace(/\b(?:Severim|Sevmem|Sevebilirsin|Sana göre değil)\.?/gi, '')
  .replace(/denenmiş/gi, 'hazırlama notlarında öne çıkan')
  .replace(/\s{2,}/g, ' ').trim()

function ingredientFromText(text: string, index: number): Ingredient {
  const cleaned = text.replace(/^[•-]\s*/, '').trim()
  const numberValue=(value:string)=>value.includes('/')?Number(value.split('/')[0])/Number(value.split('/')[1]):Number(value.replace(',','.'))
  const numeric='(\\d+(?:[.,]\\d+)?|\\d+\\/\\d+)'
  const direct=cleaned.match(new RegExp(`^${numeric}(?:\\s*[-–]\\s*${numeric})?\\s*(g|ml|adet)\\b\\s*(.*)$`,'i'))
  const parenthetical=cleaned.match(new RegExp(`\\(${numeric}(?:\\s*[-–]\\s*${numeric})?\\s*(g|ml|adet)\\)`,'i'))
  const withoutMetric=parenthetical?cleaned.replace(parenthetical[0],' ').replace(/\s{2,}/g,' ').trim():cleaned
  const householdMatch=direct?null:withoutMetric.match(new RegExp(`^${numeric}(?:\\s*[-–]\\s*${numeric})?\\s*(?:silme\\s+|tepeleme\\s+)?(su bardağı|yemek kaşığı|tatlı kaşığı|çay kaşığı|adet)(?=\\s|$)\\s*(.*)$`,'i'))
  let amount=direct?numberValue(direct[1]):parenthetical?numberValue(parenthetical[1]):householdMatch?numberValue(householdMatch[1]):undefined
  let amountMax=direct?.[2]?numberValue(direct[2]):parenthetical?.[2]?numberValue(parenthetical[2]):householdMatch?.[2]?numberValue(householdMatch[2]):undefined
  let unit=(direct?.[3]??parenthetical?.[3])?.toLocaleLowerCase('tr-TR') as 'g'|'ml'|'adet'|undefined
  let name=(direct?.[4]??householdMatch?.[4]??withoutMetric).replace(/^[-–]\s*/,'').trim()
  if(parenthetical){
    const householdPrefix=withoutMetric.match(new RegExp(`^${numeric}(?:\\s*[-–]\\s*${numeric})?\\s*(?:silme\\s+|tepeleme\\s+)?(?:su bardağı|yemek kaşığı|tatlı kaşığı|çay kaşığı|adet)(?=\\s|$)\\s*`,'i'))
    if(householdPrefix) name=withoutMetric.slice(householdPrefix[0].length).trim()
  }
  if(householdMatch&&!unit&&amount!==undefined){
    const householdUnit=householdMatch[3].toLocaleLowerCase('tr-TR')
    if(householdUnit==='adet')unit='adet'
    else {
      const multiplier=householdUnit==='su bardağı'?200:householdUnit==='yemek kaşığı'?15:householdUnit==='tatlı kaşığı'?10:5
      const liquid=/su\b|süt|krema|yoğurt|espresso|kahve|limon suyu|meyve suyu|püre|yağ|bal|pekmez/i.test(name)
      if(liquid){unit='ml';amount*=multiplier;if(amountMax!==undefined)amountMax*=multiplier}
      else {const density=/şeker/i.test(name)?15:/kakao/i.test(name)?7:/salep/i.test(name)?3:/fıstık|badem|ceviz|fındık/i.test(name)?10:12;unit='g';amount*=density;if(amountMax!==undefined)amountMax*=density}
    }
  }
  let household = 'Ev ölçüsü tarife göre belirtilmiştir'
  if(parenthetical||householdMatch)household=(cleaned.match(/^(.+?)(?=\s*\()/)?.[1]??householdMatch?.[0]??household).trim()
  if (amount && unit === 'ml') household = amount >= 200 ? `≈ ${(amount / 200).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} su bardağı` : `≈ ${(amount / 15).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yemek kaşığı`
  if (amount && unit === 'g') {
    if (/\bbuz\b/i.test(name)) household = `≈ ${Math.max(1, Math.round(amount / 25))} orta boy buz küpü (yaklaşık 25 g/adet)`
    else {
    const density = /şeker/i.test(name) ? 15 : /kakao/i.test(name) ? 7 : /salep/i.test(name) ? 3 : /yoğurt/i.test(name) ? 15 : /bal/i.test(name) ? 21 : /fıstık|badem|ceviz|fındık/i.test(name) ? 10 : 12
    household = `≈ ${(amount / density).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yemek kaşığı (yoğunluğa göre)`
    }
  }
  if (amount && unit === 'adet') household = `${amount} adet`
  const substitutions: Ingredient['substitutions'] = []
  const key = normalize(name)
  if (key.includes('suzme yogurt')) {
    substitutions.push(
      { name: 'Tam yağlı Yunan tipi yoğurt', amount: 'Gereken gramaj kadar (1:1)', impact: 'Düşük', warning: 'Protein ve yağ oranı yakın bir ürün seç.' },
      { name: 'Evde süzülmüş tam yağlı yoğurt', amount: 'Gereken miktarın yaklaşık %125’iyle başla; süzme sonunda tarifteki gramaja gel', impact: 'Düşük', warning: 'Tülbentte buzdolabında 2–4 saat süz; çıkan suyu tarife ekleme.' },
      { name: 'Koyu bitkisel yoğurt', amount: '1:1', impact: 'Yüksek', warning: 'Süt alerjeni azalabilir ancak aroma, yağ ve donma dokusu belirgin değişir.' },
    )
  } else if (key.includes('yogurt')) {
    substitutions.push({ name: 'Süzme yoğurt + süt', amount: 'Yoğurdun %80’i süzme yoğurt, %20’si süt', impact: 'Düşük', warning: 'Tam yağlı ürünlerle daha yakın doku elde edilir.' })
  }
  if (key.includes('salep')) substitutions.push({ name: 'Mısır nişastası', amount: 'Her 5 g salep için 8 g mısır nişastası', impact: 'Yüksek', warning: 'Salep aromasını ve uzayan dokuyu vermez; nişastayı az miktar soğuk sütle açıp bazla 2 dakika pişir.' })
  if (key.includes('krema')) substitutions.push(
    { name: 'Tam yağlı Hindistan cevizi kreması', amount: '1:1', impact: 'Orta', warning: 'Hindistan cevizi aroması ve alerjen profili değişir.' },
    { name: 'Tam yağlı süt + tereyağı', amount: 'Her 100 ml krema için 70 ml süt + 30 g eritilip soğutulmuş tereyağı', impact: 'Orta', warning: 'İyice emülsifiye et; çırpılmış krema gereken servislerde uygun değildir.' },
  )
  if (key.includes('sut') && !key.includes('suzme')) substitutions.push(
    { name: 'Laktozsuz tam yağlı süt', amount: '1:1', impact: 'Düşük', warning: 'Laktoz intoleransı için uygundur; süt proteini alerjisi için uygun değildir.' },
    { name: 'Şekersiz soya içeceği', amount: '1:1', impact: 'Orta', warning: 'Protein oranı yüksek ürünü seç; soya alerjenini kontrol et.' },
  )
  // Şeker donma noktasını ve dokuyu belirler. Ev tipi tariflerde yanıltıcı,
  // zor bulunan şuruplar önermek yerine doğrudan ikame vermiyoruz.
  if (key.includes('yumurta sarisi')) substitutions.push({ name: 'Mısır nişastası', amount: 'Her yumurta sarısı için 8 g nişasta + 15 ml süt', impact: 'Yüksek', warning: 'Emülsiyon ve yumurta aroması değişir; karışımı nişasta pişene kadar ısıt.' })
  if (key.includes('bal')) substitutions.push({ name: 'Akçaağaç şurubu', amount: '1:1; diğer sıvıyı küçük miktarda azalt', impact: 'Orta', warning: 'Aroma ve renk değişir.' })
  if (key.includes('vanilya')) substitutions.push({ name: 'Vanilinli şeker', amount: '1 tatlı kaşığı özüt için 1 paket; toplam şekeri paket gramı kadar azalt', impact: 'Orta', warning: 'Aroma daha tek boyutlu olur.' })
  if (key.includes('kakao')) substitutions.push({ name: 'Eritilmiş bitter çikolata', amount: 'Her 25 g kakao için 70 g çikolata; şekeri yaklaşık 15 g azalt', impact: 'Orta', warning: 'Yağ oranı ve doku artar; çikolatanın süt/soya alerjenini kontrol et.' })
  if (/(espresso|kahve)/.test(key)) substitutions.push({ name: 'Yoğun çözünür kahve', amount: '60 ml espresso için 2 tatlı kaşığı kahveyi 60 ml suda çöz', impact: 'Orta', warning: 'Kavrulmuş aroma daha keskin olabilir.' })
  if (/(oreo|biskuvi|lotus)/.test(key)) substitutions.push({ name: key.includes('lotus') ? 'Başka bir karamelli speculoos bisküvi' : 'Başka bir kakaolu kremalı sandviç bisküvi', amount: 'Aynı gramaj', impact: 'Düşük', warning: 'Gluten, süt ve soya alerjenlerini ürün etiketinden yeniden kontrol et.' })
  if (key.includes('dondurma')) substitutions.push({ name: 'Aynı aromada Frozen Yogurt', amount: '1:1', impact: 'Yüksek', warning: 'Milkshake daha ekşi, daha hafif ve daha akışkan olur.' })
  const metric=amount!==undefined&&unit?`${amount.toLocaleString('tr-TR',{maximumFractionDigits:1})}${amountMax!==undefined?`–${amountMax.toLocaleString('tr-TR',{maximumFractionDigits:1})}`:''} ${unit}`:cleaned
  return { id: `i-${index}-${slugify(name)}`, name, metric, household, scalableAmount: amount, scalableAmountMax:amountMax, scalableUnit: unit, critical: /salep|yumurta|şeker/i.test(name), substitutions }
}

function toSections(ingredients: string[], mixIns: string[]): IngredientSections {
  const seen=new Set<string>()
  const converted = ingredients.map(ingredientFromText).filter(item=>{const key=`${normalize(item.name)}:${item.metric}`;if(seen.has(key))return false;seen.add(key);return true})
  const baseWords = /süt|krema|yoğurt|şeker|bal|salep|su\b|yumurta|buz\b/i
  return {
    base: converted.filter(item => baseWords.test(item.name)),
    aroma: converted.filter(item => !baseWords.test(item.name)),
    mixIn: mixIns.map((item, index) => ingredientFromText(item, ingredients.length + index)),
    serving: [],
  }
}

const imageProgram = (key: string) => {
  if (key === 'buzlu-cikolata') return 'Frozen Drink'
  if (key === 'limonlu-light-dondurma') return 'Lite Ice Cream'
  if (key === 'limonlu-frozen-drink') return 'Frozen Drink'
  if (key === 'limon-sorbe-vanilyali-frozen-yogurt-katmanli') return 'Frozen Yogurt'
  if (key.endsWith('-frozen-yogurt')) return 'Frozen Yogurt'
  if (key.endsWith('-sorbe')) return 'Sorbet'
  if (key.endsWith('-gelato')) return 'Gelato'
  if (key.endsWith('-frappe')) return 'Frappe'
  if (key.endsWith('-slushie')) return 'Slushie'
  if (key.endsWith('-smoothie')) return 'Smoothie'
  if (key.endsWith('-milkshake')) return 'Milkshake'
  return 'Ice Cream'
}
const imageFlavor = (key: string) => key.replace(/-(?:frozen-drink|frozen-yogurt|light-dondurma|dondurma|sorbe|gelato|frappe|slushie|smoothie|milkshake)$/, '').replace(/-/g, ' ')
const imageNameAliases: Record<string, string> = { 'klasik karpuzlu': 'karpuzlu', 'yogurtlu': 'klasik', 'karamelli tuzlu': 'tuzlu karamelli' }
type IllustratedRow = CategoryRow & { image: string | null; displayName: string; imageShared?: boolean }
const illustratedRows: IllustratedRow[] = recipeImageEntries.filter(({ key }) => key !== 'avokadolu').map(({ key, url }) => {
  const program = imageProgram(key); const rawFlavor = imageFlavor(key); const matchFlavor = imageNameAliases[normalize(rawFlavor)] ?? rawFlavor
  const source = dedupedRows.find(row => row.program === program && normalize(row.name) === normalize(matchFlavor))
    ?? dedupedRows.find(row => row.program === program && namesMatch(row.name, matchFlavor))
    ?? dedupedRows.find(row => namesMatch(row.name, matchFlavor))
  const programNumber = programs.findIndex(item => item[0] === program) + 1
  let displayName = source?.name ?? titleCase(rawFlavor)
  if (key === 'klasik-karpuzlu-slushie') displayName = 'Klasik Karpuzlu Slushie'
  if (key === 'sutlu-karpuzlu-slushie') displayName = 'Sütlü Karpuzlu Slushie'
  if (key === 'elmali-tarcinli-sorbe') displayName = 'Elmalı Tarçınlı'
  if (key === 'limonlu-light-dondurma') displayName = 'Limonlu'
  if (key === 'limonatali-slushie') displayName = 'Limonatalı'
  if (key === 'zeytinyagli-limonlu-gelato') displayName = 'Zeytinyağlı Limonlu'
  if (key === 'balkabakli-gelato') displayName = 'Balkabaklı'
  if (key === 'brownie-fistik-milkshake') displayName = 'Brownie-Fıstık'
  if (key === 'oreo-milkshake' || key === 'oreolu-dondurma') displayName = 'Oreolu'
  if (key === 'lotuslu-milkshake' || key === 'lotuslu-dondurma') displayName = 'Lotuslu'
  if (key === 'limon-sorbe-vanilyali-frozen-yogurt-katmanli') displayName = 'Limon Sorbet + Vanilyalı Frozen Yogurt (Katmanlı)'
  return { name: displayName, displayName, program, programNumber, isNew: source?.isNew ?? true, description: source?.description ?? `${displayName}, ${programs[programNumber - 1][1]} programı için standartlaştırılmış özgün bir tarif.`, image: url }
})

const imageByKey = (key: string) => recipeImageEntries.find(item => item.key === key)?.url ?? null
const extraRows: IllustratedRow[] = [
  { name:'Avokadolu', displayName:'Avokadolu', program:'Frozen Yogurt', programNumber:5, isNew:true, description:'Avokado ve yoğurdun dengeli, pürüzsüz yorumu.', image:imageByKey('avokadolu'), imageShared:true },
  { name:'Avokadolu', displayName:'Avokadolu', program:'Smoothie', programNumber:8, isNew:true, description:'Avokado ile yoğun kıvamlı, taze bir Smoothie.', image:imageByKey('avokadolu'), imageShared:true },
]

const requestedNoImage: Array<[string, string]> = [
  ['Salepli','Ice Cream'],['Kakaolu Light','Lite Ice Cream'],['Mandalinalı','Sorbet'],['Vişneli','Sorbet'],['Muzlu','Gelato'],['Ballı Tarçınlı','Gelato'],
  ['Vanilyalı','Frozen Yogurt'],['Çilekli','Frozen Yogurt'],['Kahveli','Frappe'],['Karamelli','Frappe'],['Portakallı','Slushie'],['Çilekli','Slushie'],
  ['Muzlu','Smoothie'],['Orman Meyveli','Smoothie'],['Vanilyalı','Milkshake'],['Çilekli','Milkshake'],['Buzlu Kahve','Frozen Drink'],['Şeftalili','Frozen Drink'],
  ['Ballı Cevizli','Ice Cream'],['Damla Sakızlı','Ice Cream'],['Kayısılı','Sorbet'],['Nar Ekşili','Sorbet'],['Fıstıklı','Gelato'],['Tiramisu','Gelato'],
  ['Ballı','Frozen Yogurt'],['Böğürtlenli','Frozen Yogurt'],['Mocha','Frappe'],['Naneli','Slushie'],['Ananaslı','Smoothie'],
]
const noImageRows: IllustratedRow[] = requestedNoImage.map(([name, program]) => {
  const programNumber = programs.findIndex(item => item[0] === program) + 1
  return { name, displayName:name, program, programNumber, isNew:true, description:`${name}, ${program} programı için ayrıntılı ve standartlaştırılmış yeni tarif.`, image:null }
})

const allRows = [...illustratedRows, ...extraRows, ...noImageRows]
  .filter(row => !forbiddenRecipe(row.name))
  .filter((row, index, rows) => index === rows.findIndex(other => other.program === row.program && normalize(other.name) === normalize(row.name)))

const baseRecipes: Recipe[] = allRows.map((row) => {
  let rank = findRank(row)
  if (row.name === 'Sütlü Karpuzlu Slushie') rank = { order: 36, name: 'Sütlü Karpuzlu Slushie', program: 'Slushie', score: 65, comment: 'Karpuz + süt + bal.' }
  if (row.displayName === 'Klasik Karpuzlu Slushie') rank = { order: 37, name: 'Klasik Karpuzlu Slushie', program: 'Slushie', score: 55, comment: 'Karpuzun ferah ve klasik buzlu yorumu.' }
  if (row.program === 'Slushie' && normalize(row.name) === 'karpuzlu') rank = ranked.find(item => item.score === 55 && normalize(item.name).includes('karpuzlu slushie'))
  if (normalize(row.name) === 'susamli') rank = { order: Number.MAX_SAFE_INTEGER - 1, name: 'Susamlı', program: row.program, score: 25, comment: 'Kavrulmuş susam aroması belirgin; dengeli tatlandırma ister.' }
  if (normalize(row.name) === normalize('Fıstık Ezmesi-Reçelli')) rank = { order: Number.MAX_SAFE_INTEGER - 2, name: 'Fıstık Ezmesi-Reçelli', program: row.program, score: 80, comment: 'Fıstık ezmesi ve reçel; ilginç ama dengeli.' }
  const featuredScores: Record<string,{score:number;comment:string}> = {
    'ice cream:oreolu': { score:88, comment:'Vanilyalı salepli baz, kakaolu bisküvi ve krema dolgusu ile yoğun ama dengeli.' },
    'ice cream:lotuslu': { score:87, comment:'Karamelize speculoos aroması ve gevrek bisküvi parçalarıyla güçlü bir tatlı profili.' },
    'milkshake:oreolu': { score:86, comment:'Kakaolu bisküvi parçalarıyla koyu ve kremamsı bir Milkshake.' },
    'milkshake:lotuslu': { score:85, comment:'Lotus bisküvi ezmesi ve gevrek parçalarla karamelli, yoğun bir Milkshake.' },
  }
  const featured = featuredScores[`${normalize(row.program)}:${normalize(row.name)}`]
  if (featured) rank = { order: Number.MAX_SAFE_INTEGER - featured.score, name:row.name, program:row.program, score:featured.score, comment:featured.comment }
  const guide = findGuide(row)
  const displayName = row.displayName
  const generated = standardRecipe(displayName, row.program)
  const hasGuide = Boolean(guide?.ingredients.length && guide?.instructions.length)
  const expandedGuide = hasGuide ? expandGuideBase(row.program, guide!.ingredients, guide!.instructions) : null
  const sourceIngredients = expandedGuide?.ingredients ?? generated.ingredients
  let ingredients = row.program === 'Ice Cream'
    ? [...new Set([...iceCreamBase.ingredients, ...sourceIngredients.filter(item => !/(?:\bsüt\b|toz şeker|salep|tutam tuz|temel taban)/i.test(item))])]
    : sourceIngredients
  const sourceInstructions = expandedGuide?.instructions ?? generated.instructions
  let instructions = row.program === 'Ice Cream'
    ? completeGuideInstructions(row.program, [...new Set([...iceCreamBase.instructions, ...sourceInstructions])])
    : expandedGuide ? completeGuideInstructions(row.program, sourceInstructions) : sourceInstructions
  if (displayName.includes('Katmanlı')) {
    ingredients = ['450 g limon püresi ve su karışımı', '110 g toz şeker', '1 limonun ince rendelenmiş kabuğu', '400 g süzme yoğurt', '120 ml pastörize süt', '55 g bal', '1 tatlı kaşığı vanilya özütü']
    instructions = ['Limon, 110 g şeker ve limon kabuğunu pürüzsüz karıştır; ilk hazneye aktar ve MAX çizgisini geçme.', 'Yoğurt, süt, bal ve vanilyayı ayrı kapta pürüzsüz çırp; ikinci hazneye aktar.', 'İki hazneyi de düz zeminde 20–24 saat dondur.', 'Limon bazını Sorbet programında çalıştır; kırıntılıysa 1 yemek kaşığı soğuk suyla bir kez Re-Spin yap.', 'Vanilyalı yoğurt bazını ayrı haznede Frozen Yogurt programında çalıştır; gerekirse 1 yemek kaşığı sütle bir kez Re-Spin yap.', 'Soğuk servis bardaklarına iki karışımı dönüşümlü katmanla. İki donmuş bazı aynı haznede çevirmeyin.']
  }
  const id = `${row.programNumber}-${slugify(displayName)}`
  return {
    id, slug: `${slugify(displayName)}-${slugify(row.program)}`, rank: null, name: displayName,
    berkScore: rank?.score ?? null, communityScore: null, userScore: null, communityRatingCount: 0,
    berkComment: cleanCopy(rank?.comment ?? ''), category: row.program, programName: row.program, programNumber: row.programNumber,
    description: cleanCopy(rank?.comment || row.description || `${programs[row.programNumber - 1][1]} programına uygun bir Frosti lezzeti.`),
    isNew: row.isNew, hasDetailedRecipe: true,
    ingredients, instructions,
    tips: hasGuide ? guide!.tips : generated.tips, mixIns: guide?.mixIns ?? [],
    preparationTime: hasGuide ? undefined : generated.preparationTime,
    freezingTime: ['Ice Cream','Lite Ice Cream','Sorbet','Gelato','Frozen Yogurt'].includes(row.program) ? '20–24 saat' : generated.freezingTime,
    tags: tagsFor(displayName, ingredients), allergens: allergensFor(ingredients),
    image: row.image, imageAlt: row.image ? `${displayName} tarifinin hazırlanmış servis fotoğrafı` : `${displayName} için fotoğraf hazırlık aşamasında`, imageShared: row.imageShared,
    verificationStatus: 'needs-test', verificationNote: 'Mutfak testi bekliyor; fiziksel test yapıldığı iddia edilmez.',
    difficulty: row.program === 'Gelato' ? 'İleri' : ['Ice Cream','Sorbet','Frozen Yogurt'].includes(row.program) ? 'Orta' : 'Kolay',
    defaultServings: ['Frappe','Slushie','Smoothie','Milkshake','Frozen Drink'].includes(row.program) ? 2 : 8,
    capacityMl: 1000,
    ingredientSections: toSections(ingredients, guide?.mixIns ?? []),
    baseRecipe: row.program === 'Ice Cream' ? iceCreamBase : null,
    servings: ['Frappe','Slushie','Smoothie','Milkshake','Frozen Drink'].includes(row.program) ? '2 büyük bardak' : 'Yaklaşık 1 litre / 6–8 porsiyon',
    equipment: ['Kumtel Frosti HFRO-01', 'Frosti haznesi', 'Çırpıcı veya blender', ...(row.program === 'Gelato' ? ['Mutfak termometresi'] : [])],
    recipeOrigin: hasGuide ? 'Eski tarif rehberi' : 'Frosti için standartlaştırıldı',
  }
})

const scored = baseRecipes.filter(recipe => recipe.berkScore !== null).sort((a, b) => {
  const delta = (b.berkScore ?? -1) - (a.berkScore ?? -1)
  if (delta) return delta
  const aSource = ranked.findIndex(item => programMatches(a.programName, item.program) && namesMatch(a.name, item.name))
  const bSource = ranked.findIndex(item => programMatches(b.programName, item.program) && namesMatch(b.name, item.name))
  return (aSource < 0 ? Number.MAX_SAFE_INTEGER : aSource) - (bSource < 0 ? Number.MAX_SAFE_INTEGER : bSource)
})
scored.forEach((recipe, index) => { recipe.rank = index + 1 })

export const recipes = [...scored, ...baseRecipes.filter(recipe => recipe.berkScore === null)]
const originalRecipes = recipes.map(recipe => ({ ...recipe }))

type CatalogPayload = {
  overrides: Array<{ recipeId:string; verificationStatus:Recipe['verificationStatus']; verificationNote:string; content:Partial<Recipe> }>
  custom: Array<{ id:string; content:Record<string,unknown> }>
}

const customRecipe = (id:string, draft:Record<string,unknown>):Recipe => {
  const programName = String(draft.programName || 'Ice Cream')
  const programNumber = Math.max(1, programs.findIndex(item => item[0] === programName) + 1)
  const ingredients = Array.isArray(draft.ingredients) ? draft.ingredients.map(String).filter(Boolean) : []
  const instructions = Array.isArray(draft.instructions) ? draft.instructions.map(String).filter(Boolean) : []
  const name = String(draft.name || 'Yeni tarif')
  return {
    id, slug:String(draft.slug || `${slugify(name)}-${slugify(programName)}`), rank:null, name,
    berkScore:typeof draft.berkScore === 'number' ? draft.berkScore : null, communityScore:null, userScore:null, communityRatingCount:0,
    berkComment:String(draft.berkComment || 'Berk değerlendirmesi bekleniyor.'), category:programName, programNumber, programName,
    description:String(draft.description || `${name} için Frosti uyumlu tarif.`), isNew:true, hasDetailedRecipe:true,
    ingredients, instructions, tips:Array.isArray(draft.tips)?draft.tips.map(String):[], mixIns:[],
    preparationTime:String(draft.preparationTime || '15 dk'), freezingTime:/Ice Cream|Gelato|Sorbet|Frozen Yogurt/.test(programName)?'20–24 saat':'Gerekmez',
    allergens:[], tags:[], image:typeof draft.image==='string'&&draft.image?draft.image:null, imageAlt:`${name} servis görseli`,
    verificationStatus:'needs-test', verificationNote:'Yeni eklenen tarif; mutfak testi bekliyor.', difficulty:'Kolay', defaultServings:Number(draft.defaultServings)||4,
    capacityMl:1000, ingredientSections:toSections(ingredients,[]), baseRecipe:null, servings:`${Number(draft.defaultServings)||4} porsiyon`,
    equipment:['Kumtel Frosti'], recipeOrigin:'Frosti için standartlaştırıldı',
  }
}

export function applyRecipeCatalog(payload:CatalogPayload) {
  recipes.splice(0, recipes.length, ...originalRecipes.map(recipe => ({...recipe})))
  for (const override of payload.overrides) {
    const recipe=recipes.find(item=>item.id===override.recipeId)
    if(recipe) {
      Object.assign(recipe, override.content, {verificationStatus:override.verificationStatus,verificationNote:override.verificationNote})
      if(Array.isArray(override.content.ingredients)) recipe.ingredientSections=toSections(override.content.ingredients,recipe.mixIns)
    }
  }
  recipes.push(...payload.custom.map(item=>customRecipe(item.id,item.content)))
  const rated=recipes.filter(item=>item.berkScore!==null).sort((a,b)=>(b.berkScore??-1)-(a.berkScore??-1))
  recipes.sort((a,b)=>(b.berkScore??-1)-(a.berkScore??-1)); rated.forEach((item,index)=>item.rank=index+1)
  Object.assign(recipeStats,{total:recipes.length,rated:rated.length,unrated:recipes.length-rated.length,highest:Math.max(0,...rated.map(item=>item.berkScore??0)),topTen:rated.slice(0,10),ranges:[
    ['90–100',rated.filter(item=>(item.berkScore??0)>=90).length],['80–89',rated.filter(item=>(item.berkScore??0)>=80&&(item.berkScore??0)<90).length],['70–79',rated.filter(item=>(item.berkScore??0)>=70&&(item.berkScore??0)<80).length],['50–69',rated.filter(item=>(item.berkScore??0)>=50&&(item.berkScore??0)<70).length],['0–49',rated.filter(item=>(item.berkScore??0)<50).length],
  ],programAverages:programs.map(([name])=>{const list=rated.filter(item=>item.programName===name);return{name,count:list.length,average:list.length?Math.round(list.reduce((sum,item)=>sum+(item.berkScore??0),0)/list.length*10)/10:null}})})
}

export const recipeStats = {
  total: recipes.length,
  rated: scored.length,
  unrated: recipes.length - scored.length,
  highest: Math.max(...scored.map(recipe => recipe.berkScore ?? 0)),
  topTen: scored.slice(0, 10),
  ranges: [
    ['90–100', scored.filter(r => (r.berkScore ?? 0) >= 90).length],
    ['80–89', scored.filter(r => (r.berkScore ?? 0) >= 80 && (r.berkScore ?? 0) < 90).length],
    ['70–79', scored.filter(r => (r.berkScore ?? 0) >= 70 && (r.berkScore ?? 0) < 80).length],
    ['50–69', scored.filter(r => (r.berkScore ?? 0) >= 50 && (r.berkScore ?? 0) < 70).length],
    ['0–49', scored.filter(r => (r.berkScore ?? 0) < 50).length],
  ] as Array<[string, number]>,
  programAverages: programs.map(([name]) => {
    const list = scored.filter(recipe => recipe.programName === name)
    return { name, count: list.length, average: list.length ? Math.round(list.reduce((sum, recipe) => sum + (recipe.berkScore ?? 0), 0) / list.length * 10) / 10 : null }
  }),
}

export const dataAudit = {
  sourceDeclaredTotal: 107,
  parsedCategoryRows: categories.length,
  duplicateRows: categories.length - dedupedRows.length + 1,
  scoredRows: scored.length,
  corrections: ['İstenen üç patlamış mısır/leblebi tarifi kaldırıldı', 'Susamlı: 25', 'Fıstık Ezmesi-Reçelli: 80', 'Limonlu seri ve paylaşımlı avokado görseli eklendi', 'Karpuzlu Slushie iki ayrı kayıt'],
}

export const generalNotes = [
  ['Tamamen soğut', 'Dondurma ve gelato bazlarını makineye almadan önce tamamen soğut.'],
  ['Kapasiteyi aşma', 'Hazırlanan karışım ve Mix-In toplamı 1 litreyi geçmemeli.'],
  ['Mix-In zamanlaması', 'Parçalı malzemeleri programın uygun aşamasında ekle.'],
  ['Sıcak karışımı hazneye koyma', 'Karamel veya pişmiş baz kullandıysan önce oda sıcaklığına, ardından buzdolabı sıcaklığına getir. Sıcak karışım hem hazneye zarar verebilir hem de donma sonucunu bozar.'],
  ['Yumurta bazını kaynatma', 'Gelato bazında 80–85°C aralığını koru ve 85°C’yi aşma.'],
] as const
