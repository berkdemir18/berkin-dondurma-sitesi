import { describe, expect, it } from 'vitest'
import { dataAudit, iceCreamBase, recipes } from './recipes'
import { recipeImageCount } from './recipeImages'

describe('yetkili tarif verisi doğrulaması', () => {
  it('aynı program ve tarif kimliğini tekrarlamaz', () => {
    const keys = recipes.map(r => `${r.programName}:${r.id}`)
    const duplicates = keys.filter((key, index) => keys.indexOf(key) !== index)
    expect(duplicates).toEqual([])
  })
  it('bütün Berk puanlarını 0–100 aralığında tutar', () => {
    expect(recipes.every(r => r.berkScore === null || (r.berkScore >= 0 && r.berkScore <= 100))).toBe(true)
  })
  it('istenen düzeltmeleri uygular', () => {
    expect(recipes.some(r => /Leblebili|Patlamış Mısır/i.test(r.name))).toBe(false)
    expect(recipes.find(r => r.name === 'Susamlı')?.berkScore).toBe(25)
    expect(recipes.find(r => r.name === 'Fıstık Ezmesi-Reçelli')?.berkScore).toBe(80)
    expect(recipes.some(r => /Fırık|Badimli|Pişmanyieli|Taḥin|Kızılıklı/i.test(r.name))).toBe(false)
  })
  it('puanı olmayan tariflere puan üretmez', () => {
    expect(recipes.filter(r => r.isNew && !r.berkComment).some(r => r.berkScore === null)).toBe(true)
  })
  it('sıralamayı yüksekten düşüğe ve kesintisiz kurar', () => {
    const ranked = recipes.filter(r => r.rank !== null)
    expect(ranked.every((r, i) => r.rank === i + 1)).toBe(true)
    expect(ranked.every((r, i) => i === 0 || (ranked[i-1].berkScore ?? 0) >= (r.berkScore ?? 0))).toBe(true)
  })
  it('iki Karpuzlu Slushie kaydını ayrı tutar', () => {
    const list = recipes.filter(r => r.programName === 'Slushie' && r.name.includes('Karpuzlu Slushie'))
    expect(list.map(r => r.name).sort()).toEqual(['Klasik Karpuzlu Slushie','Sütlü Karpuzlu Slushie'].sort())
    expect(list.map(r => r.berkScore).sort()).toEqual([55,65])
  })
  it('Berk, topluluk ve kullanıcı puanlarını bağımsız alanlarda tutar', () => {
    const recipe = recipes.find(r => r.berkScore !== null)!
    expect(recipe).toHaveProperty('berkScore'); expect(recipe).toHaveProperty('communityScore'); expect(recipe).toHaveProperty('userScore')
    expect(recipe.communityScore).toBeNull(); expect(recipe.userScore).toBeNull()
  })
  it('kaynak başlık toplamı ile programlı sayımı raporlar', () => {
    expect(dataAudit.parsedCategoryRows).not.toBe(dataAudit.sourceDeclaredTotal)
  })
  it('her tarifte malzeme, yapılış ve kaynak etiketi bulunur', () => {
    expect(recipes.every(r => r.ingredients.length > 0)).toBe(true)
    expect(recipes.every(r => r.instructions.length > 0)).toBe(true)
    expect(recipes.every(r => r.image === null || r.image.endsWith('.webp'))).toBe(true)
    expect(recipes.every(r => ['Eski tarif rehberi','Frosti için standartlaştırıldı'].includes(r.recipeOrigin))).toBe(true)
  })
  it('yeni fotoğrafları ve bilinçli ortak avokado görselini bağlar', () => {
    expect(recipeImageCount).toBeGreaterThan(107)
    expect(recipes.filter(r => r.imageShared && r.name === 'Avokadolu')).toHaveLength(2)
    expect(recipes.some(r => r.image === null)).toBe(true)
    expect(recipes.some(r => r.name.includes('Limon') && r.programName === 'Sorbet')).toBe(true)
  })
  it('dondurma programında Berk ana bazını kullanır', () => {
    const iceCreamRecipes = recipes.filter(r => r.programName === 'Ice Cream')
    expect(iceCreamRecipes.length).toBeGreaterThan(0)
    expect(iceCreamRecipes.every(r => r.baseRecipe?.title === iceCreamBase.title)).toBe(true)
    expect(iceCreamRecipes.every(r => iceCreamBase.ingredients.every(item => r.ingredients.includes(item)))).toBe(true)
  })
  it('fotoğraf başlıklarını doğru Türkçe yazımla gösterir', () => {
    expect(recipes.some(r => /Portakalli|Elmali|Tarcinli|Safranli|Cayli|Adacayli|Akcaagacli/.test(r.name))).toBe(false)
    expect(recipes.some(r=>r.name==='Limonatalı'&&r.programName==='Slushie')).toBe(true)
    expect(recipes.some(r=>r.name==='Zeytinyağlı Limonlu'&&r.programName==='Gelato')).toBe(true)
    expect(recipes.some(r=>r.name==='Brownie-Fıstık'&&r.programName==='Milkshake')).toBe(true)
    expect(recipes.some(r=>r.name==='Balkabaklı'&&r.programName==='Gelato')).toBe(true)
  })
  it('Oreolu ve Lotuslu tarifleri iki programda 80–89 aralığına ekler',()=>{
    const featured=recipes.filter(r=>['Oreolu','Lotuslu'].includes(r.name)&&['Ice Cream','Milkshake'].includes(r.programName))
    expect(featured).toHaveLength(4)
    expect(featured.every(r=>(r.berkScore??0)>=80&&(r.berkScore??0)<=89)).toBe(true)
    expect(featured.every(r=>Boolean(r.image))).toBe(true)
  })
  it('süzme yoğurt için ölçülü ve etki düzeyli ikameler sunar',()=>{
    const ingredient=recipes.flatMap(r=>Object.values(r.ingredientSections).flat()).find(item=>item.name.toLocaleLowerCase('tr-TR').includes('süzme yoğurt'))
    expect(ingredient?.substitutions?.some(item=>item.name.includes('Yunan tipi'))).toBe(true)
    expect(ingredient?.substitutions?.some(item=>item.amount.includes('%125'))).toBe(true)
  })
  it('eski ev ölçülerini porsiyon ölçeklemesine uygun sayısal değerlere dönüştürür',()=>{
    const karamelli=recipes.find(recipe=>recipe.name==='Karamelli'&&recipe.programName==='Ice Cream')!
    const ingredients=Object.values(karamelli.ingredientSections).flat()
    const milk=ingredients.find(item=>item.name.toLocaleLowerCase('tr-TR').includes('tam yağlı süt'))
    const sugar=ingredients.find(item=>item.name.toLocaleLowerCase('tr-TR').includes('toz şeker'))
    expect(milk?.scalableAmount).toBe(400)
    expect(milk?.scalableUnit).toBe('ml')
    expect(sugar?.scalableAmount).toBe(60)
    expect(sugar?.scalableAmountMax).toBe(75)
  })
})
