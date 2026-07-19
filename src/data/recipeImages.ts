const imageModules = import.meta.glob('../assets/recipes/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const slugify = (value: string) => value.toLocaleLowerCase('tr-TR')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/ı/g, 'i')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

export const recipeImageEntries = Object.entries(imageModules).map(([path, url]) => ({
  key: path.split('/').pop()!.replace(/\.webp$/, ''),
  url,
})).sort((a, b) => a.key.localeCompare(b.key, 'tr'))

const images = recipeImageEntries

const programSuffix: Record<string, string> = {
  'Ice Cream': 'dondurma',
  'Lite Ice Cream': 'dondurma',
  Sorbet: 'sorbe',
  Gelato: 'gelato',
  'Frozen Yogurt': 'frozen-yogurt',
  Frappe: 'frappe',
  Slushie: 'slushie',
  Smoothie: 'smoothie',
  Milkshake: 'milkshake',
  'Frozen Drink': 'buzlu-icecek',
}

const aliases: Record<string, string> = {
  'tuzlu-karamelli': 'karamelli-tuzlu',
  'fistikli': 'antep-fistikli',
  'klasik-frozen-yogurt': 'yogurtlu-frozen-yogurt',
  'klasik': 'yogurtlu',
}

function findRecipeImage(name: string, program: string) {
  const nameKey = slugify(name)
  const suffix = programSuffix[program]
  const aliasKey = aliases[nameKey]
  const candidates = [nameKey, suffix ? `${nameKey}-${suffix}` : nameKey, aliasKey, aliasKey && suffix ? `${aliasKey}-${suffix}` : undefined].filter(Boolean)
  for (const candidate of candidates) {
    const exact = images.find(image => image.key === candidate)
    if (exact) return exact.url
  }
  return null
}

export function hasRecipeImage(name: string, program: string) {
  return Boolean(findRecipeImage(name, program))
}

export function recipeImageFor(name: string, program: string) {
  const image = findRecipeImage(name, program)
  if (!image) throw new Error(`\"${name}\" (${program}) için eşleşen tarif fotoğrafı bulunamadı.`)
  return image
}

export const recipeImageCount = images.length
