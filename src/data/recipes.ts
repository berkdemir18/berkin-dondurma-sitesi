import rankingSource from '../../upload/TARİF BERK - SIRALI(3).txt?raw'
import guideSource from '../../upload/TARİF BERK(3).txt?raw'

export type Recipe = {
  id: number
  slug: string
  rank: number
  name: string
  score: number
  category: string
  programNumber: number
  programName: string
  description: string
  ingredients: string[]
  instructions: string[]
  tips: string[]
  mixIns: string[]
  preparationTime?: string
  freezingTime?: string
  tags: string[]
}

export const programs = [
  ['Dondurma', 'Klasik, yoğun ve salep bazlı tarifler'],
  ['Light Dondurma', 'Daha hafif, yoğurtlu ve meyveli seçenekler'],
  ['Sorbe', 'Meyve ve şerbet bazlı ferah tarifler'],
  ['Gelato', 'İtalyan usulü kremamsı dondurmalar'],
  ['Donmuş Yoğurt', 'Yoğurt bazlı serin tatlar'],
  ['Frappe', 'Kahveli buzlu içecekler'],
  ['Buzlu İçecek', 'Serin ve hızlı hazırlanan içecekler'],
  ['Slushie', 'Kıtır buz dokulu yaz lezzetleri'],
  ['Milkshake', 'Dondurma bazlı yoğun shake tarifleri'],
  ['Smoothie', 'Meyve ve yoğurt/süt karışımları'],
] as const

const fixes = (value: string) => value
  .replace(/FIRIK/g, 'FISTIK')
  .replace(/Fırık/g, 'Fıstık')
  .replace(/MİLKSHAKE/g, 'MILKSHAKE')
  .replace(/karatlı/gi, 'tatlı')
  .trim()

const normalize = (value: string) => fixes(value)
  .toLocaleLowerCase('tr-TR')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9çğıöşü]+/g, ' ')
  .trim()

const slugify = (value: string) => normalize(value)
  .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
  .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
  .replace(/\s+/g, '-')

type GuideRecipe = { title: string; program: string; ingredients: string[]; instructions: string[]; tips: string[]; mixIns: string[] }

function parseGuide(): GuideRecipe[] {
  const result: GuideRecipe[] = []
  const sectionRx = /={20,}\s*\n\s*(\d+)\.\s+([^\n]+?)\s+PROGRAMI\s*\n={20,}([\s\S]*?)(?=\n={20,}\s*\n\s*\d+\.|\n={20,}\s*\n\s*MİX-IN|$)/g
  for (const section of guideSource.matchAll(sectionRx)) {
    const program = fixes(section[2])
    const body = section[3]
    const blocks = [...body.matchAll(/---\s*([^\n]+?)\s*---\s*\n([\s\S]*?)(?=\n---|$)/g)]
    for (const block of blocks) {
      const title = fixes(block[1].replace(/\s*\((FAVORİ|PEANUT BUTTER|PISTACHIO|SALTED CARAMEL|VİRAL[^)]*)\)/gi, ''))
      const text = block[2].trim()
      const ingredientPart = text.match(/Malzemeler:\s*([\s\S]*?)(?=\nYapılışı:|\nAlt kısım:|$)/i)?.[1] ?? ''
      const ingredients = ingredientPart.split('\n').map(line => fixes(line.replace(/^\s*-\s*/, ''))).filter(Boolean)
      const instructionPart = text.match(/Yapılışı:\s*([\s\S]*?)(?=\n(?:NOT|PÜF NOKTASI|Mix-In):|$)/i)?.[1] ?? ''
      const instructions = instructionPart.split(/\n+/).map(fixes).filter(Boolean)
      if (!instructions.length && /Alt kısım:/i.test(text)) {
        instructions.push(...text.split('\n').map(fixes).filter(line => /^(Alt|Üst|Tek kapta)/i.test(line)))
      }
      const tipText = text.match(/(?:NOT|PÜF NOKTASI):?\s*([\s\S]*?)(?=\nMix-In:|$)/i)?.[1]
      const tips = tipText ? [fixes(tipText.replace(/\n/g, ' '))] : []
      const mixText = text.match(/Mix-In:\s*([^\n]+)/i)?.[1]
      result.push({ title, program, ingredients, instructions, tips, mixIns: mixText ? [fixes(mixText)] : [] })
    }
  }
  return result
}

function comparableName(value: string, program: string) {
  let clean = fixes(value).replace(/\([^)]*\)/g, '')
  const suffixes = [program, 'Dondurma', 'Gelato', 'Frappe', 'Milkshake', 'Smoothie', 'Sorbe', 'Slushie', 'Donmuş Yoğurt']
  for (const suffix of suffixes) clean = clean.replace(new RegExp(`\\s+${suffix}$`, 'i'), '')
  return normalize(clean)
}

function tagsFor(name: string, ingredients: string[]) {
  const haystack = normalize(`${name} ${ingredients.join(' ')}`)
  const tags: string[] = []
  const groups: Record<string, string[]> = {
    Karamel: ['karamel'], Kahve: ['kahve', 'espresso', 'mocha', 'tiramisu'], Çikolata: ['çikolata', 'kakao', 'oreo', 'brownie'],
    Meyve: ['muz', 'çilek', 'mango', 'kavun', 'karpuz', 'limon', 'vişne', 'şeftali', 'böğürtlen', 'yaban mersini', 'ananas', 'portakal'],
  }
  Object.entries(groups).forEach(([tag, needles]) => { if (needles.some(n => haystack.includes(normalize(n)))) tags.push(tag) })
  return tags
}

const guideRecipes = parseGuide()
const programNumber = Object.fromEntries(programs.map((p, i) => [p[0], i + 1]))

export const recipes: Recipe[] = [...rankingSource.matchAll(/-{20,}\s*\n\s*(\d+)\.\s+(.+?)\s+—\s+(\d+)\/100\s*\n-{20,}\s*\n([\s\S]*?)\nProgram:\s*([^\n]+)/g)].map(match => {
  const rank = Number(match[1])
  const rawName = fixes(match[2])
  const score = Number(match[3])
  const description = fixes(match[4].replace(/\n/g, ' '))
  const programName = fixes(match[5]).replace('MILKSHAKE', 'Milkshake')
  const target = comparableName(rawName, programName)
  const candidates = guideRecipes.filter(recipe => normalize(recipe.program) === normalize(programName))
  const guide = candidates.find(recipe => comparableName(recipe.title, programName) === target)
    ?? candidates.find(recipe => comparableName(recipe.title, programName).includes(target) || target.includes(comparableName(recipe.title, programName)))
  const displayName = fixes(rawName.replace(/\s*\((DONDURMA|GELATO|DONMUŞ YOĞURT|VİRAL)\)\s*$/i, ''))
    .toLocaleLowerCase('tr-TR').replace(/(^|\s|[-–])\p{L}/gu, letter => letter.toLocaleUpperCase('tr-TR'))
  const ingredients = guide?.ingredients ?? []
  return {
    id: rank, slug: slugify(displayName), rank, name: displayName, score,
    category: programName, programNumber: Number(programNumber[programName] ?? 0), programName,
    description, ingredients, instructions: guide?.instructions ?? [], tips: guide?.tips ?? [], mixIns: guide?.mixIns ?? [],
    freezingTime: guide?.instructions.join(' ').match(/(\d+(?:-\d+)?\s*(?:saat|dk))/i)?.[1],
    tags: tagsFor(displayName, ingredients),
  }
})

export const generalNotes = [
  ['Tamamen soğut', 'Dondurma ve gelato bazlarını makineye almadan önce tamamen soğut.'],
  ['20–24 saat dondur', 'Salep bazlı karışımları tarifte belirtildiği gibi kapta dondur.'],
  ['Mix-In zamanlaması', 'Parçalı malzemeleri programın uygun aşamasında ekle.'],
  ['Sıcak karamele dikkat', 'Eriyen şekeri sıcak tabana eklerken sıçrama riski vardır.'],
  ['Yumurta bazını kaynatma', 'Gelato bazında 80–85°C aralığını koru ve 85°C’yi aşma.'],
  ['İki lezzet, tek kap', 'Alt ve üst katmanları ayrı hazırlayarak aynı kapta iki tat deneyebilirsin.'],
] as const
