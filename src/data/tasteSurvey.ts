import type { Recipe } from './recipes'

export type SurveyOption = { value: string; label: string; detail: string; tags: string[]; programs?: string[] }
export type SurveyQuestion = { id: string; eyebrow: string; title: string; description: string; multiple?: boolean; options: SurveyOption[] }

export const tasteQuestions: SurveyQuestion[] = [
  { id:'anchor', eyebrow:'Lezzet pusulan', title:'Tatlı seçerken ilk nereye yönelirsin?', description:'Bir veya daha fazla seçeneği işaretleyebilirsin.', multiple:true, options:[
    {value:'caramel',label:'Karamel ve bisküvi',detail:'Kavrulmuş, tereyağlı, sıcak tatlar',tags:['Karamel']},
    {value:'chocolate',label:'Çikolata',detail:'Kakao, brownie ve yoğun tatlar',tags:['Çikolata']},
    {value:'coffee',label:'Kahve',detail:'Espresso, mocha ve tiramisu',tags:['Kahve'],programs:['Frappe']},
    {value:'fruit',label:'Meyve',detail:'Canlı, ferah ve doğal aromalar',tags:['Meyve'],programs:['Sorbet','Smoothie']},
  ]},
  { id:'intensity',eyebrow:'Yoğunluk',title:'Bir kaşıkta ne kadar güçlü tat istersin?',description:'Aroma yoğunluğunu tarif eder.',options:[
    {value:'gentle',label:'Yumuşak',detail:'Sütlü, sade ve sakin',tags:['Klasik']},{value:'balanced',label:'Dengeli',detail:'Tat belirgin ama yorucu değil',tags:['Dengeli']},{value:'bold',label:'Yoğun',detail:'Ana aroma çok net gelsin',tags:['Yoğun']},{value:'wild',label:'Sürprizli',detail:'Alışılmadık eşleşmelere açığım',tags:['Deneysel']},
  ]},
  { id:'balance',eyebrow:'Tat dengesi',title:'Damakta hangi bitiş seni mutlu eder?',description:'Şeker, ekşilik ve tuz dengesini seç.',options:[
    {value:'sweet',label:'Klasik tatlı',detail:'Yuvarlak ve tatlı',tags:['Klasik']},{value:'salty',label:'Tatlı–tuzlu',detail:'Tuzlu karamel gibi',tags:['Karamel']},{value:'tart',label:'Ekşi–ferah',detail:'Narenciye ve kırmızı meyve',tags:['Meyve'],programs:['Sorbet']},{value:'light',label:'Az tatlı',detail:'Temiz ve hafif bitiş',tags:['Hafif'],programs:['Lite Ice Cream','Frozen Yogurt']},
  ]},
  { id:'texture',eyebrow:'Doku',title:'İdeal kıvamın hangisi?',description:'Kaşıktaki veya bardaktaki hissi düşün.',options:[
    {value:'creamy',label:'İpeksi ve kremsi',detail:'Kaşıkta yavaşça erisin',tags:['Kremsi'],programs:['Gelato','Ice Cream']},{value:'icy',label:'Buzlu ve ferah',detail:'Kristalli, serinletici',tags:['Meyve'],programs:['Sorbet','Slushie']},{value:'chunky',label:'Parçacıklı',detail:'Mix-In sürprizleri olsun',tags:['Çikolata','Karamel'],programs:['Ice Cream']},{value:'drink',label:'Yoğun içecek',detail:'Pipetle içilecek kadar akışkan',tags:[],programs:['Milkshake','Smoothie','Frappe']},
  ]},
  { id:'dairy',eyebrow:'Baz tercihi',title:'Süt ürünleriyle ilişkin nasıl?',description:'Önerilerin temel yapısını belirler.',options:[
    {value:'full',label:'Tam sütlü',detail:'Krema ve süt benim için tamam',tags:['Kremsi'],programs:['Ice Cream','Gelato']},{value:'yogurt',label:'Yoğurtlu–hafif',detail:'Hafif ekşilik hoşuma gider',tags:['Hafif'],programs:['Frozen Yogurt','Lite Ice Cream']},{value:'free',label:'Sütsüz',detail:'Meyve ve su bazlı olsun',tags:['Meyve'],programs:['Sorbet','Slushie']},{value:'flex',label:'Hepsine açığım',detail:'Lezzetliyse baz fark etmez',tags:[]},
  ]},
  { id:'fruit',eyebrow:'Meyve haritası',title:'Hangi meyve ailesi seni daha çok çeker?',description:'Sana uyan tüm aileleri seç.',multiple:true,options:[
    {value:'berry',label:'Kırmızı meyveler',detail:'Çilek, vişne, böğürtlen',tags:['Meyve']},{value:'citrus',label:'Narenciye',detail:'Limon, portakal, mandalina',tags:['Meyve'],programs:['Sorbet']},{value:'tropical',label:'Tropik',detail:'Mango, ananas, hindistan cevizi',tags:['Meyve'],programs:['Smoothie']},{value:'local',label:'Yerel ve nostaljik',detail:'Kavun, üzüm, incir, kızılcık',tags:['Meyve']},
  ]},
  { id:'nuts',eyebrow:'Kuruyemiş',title:'Kuruyemiş tarafında favorin?',description:'Alerjin varsa yalnızca “kaçınırım” seç.',multiple:true,options:[
    {value:'pistachio',label:'Antep fıstığı',detail:'Yoğun ve rafine',tags:['Fıstık']},{value:'hazelnut',label:'Fındık veya yer fıstığı',detail:'Kavrulmuş ve güçlü',tags:['Fıstık']},{value:'almond',label:'Badem veya ceviz',detail:'Daha narin ve aromatik',tags:['Fıstık']},{value:'avoid',label:'Kuruyemişten kaçınırım',detail:'Bu grubu önermeyin',tags:['Kuruyemişsiz']},
  ]},
  { id:'caffeine',eyebrow:'Kafein',title:'Kahve ve çay aromalarında neredesin?',description:'İçecek ve tatlı önerilerini keskinleştirir.',options:[
    {value:'espresso',label:'Espresso',detail:'Sert ve modern',tags:['Kahve'],programs:['Frappe']},{value:'turkish',label:'Türk kahvesi',detail:'Kavrulmuş ve geleneksel',tags:['Kahve']},{value:'tea',label:'Çay veya matcha',detail:'Bitkisel ve ferah',tags:['Deneysel']},{value:'none',label:'Kafeinsiz',detail:'Kahve aroması aramam',tags:['Kafeinsiz']},
  ]},
  { id:'adventure',eyebrow:'Merak seviyesi',title:'Yeni tatlara ne kadar açıksın?',description:'Güvenli favorilerle deneysel tariflerin oranını belirler.',options:[
    {value:'classic',label:'Klasiklerden şaşmam',detail:'Vanilya, çikolata, çilek',tags:['Klasik']},{value:'little',label:'Biraz yenilik',detail:'Tanıdık tada küçük sürpriz',tags:['Dengeli']},{value:'spice',label:'Baharat ve bitki',detail:'Safran, tarçın, lavanta',tags:['Deneysel']},{value:'all',label:'Beni şaşırt',detail:'En sıra dışı eşleşmeleri getir',tags:['Deneysel']},
  ]},
  { id:'moment',eyebrow:'Servis anı',title:'Frosti’yi en çok hangi anda çalıştırırsın?',description:'Son öneri setinin formatını belirler.',options:[
    {value:'dessert',label:'Akşam tatlısı',detail:'Kaşıkla, sakin sakin',tags:['Kremsi'],programs:['Ice Cream','Gelato']},{value:'refresh',label:'Sıcak gün ferahlığı',detail:'Hafif ve buzlu',tags:['Meyve'],programs:['Sorbet','Slushie']},{value:'coffee',label:'Kahve molası',detail:'Enerjik ve aromatik',tags:['Kahve'],programs:['Frappe','Frozen Drink']},{value:'quick',label:'Hızlı atıştırmalık',detail:'Milkshake veya smoothie',tags:[],programs:['Milkshake','Smoothie']},
  ]},
]

export function buildTasteProfile(answers: Record<string,string[]>) {
  const selected = tasteQuestions.flatMap(q => q.options.filter(o => (answers[q.id]??[]).includes(o.value)))
  const tags = [...new Set(selected.flatMap(o => o.tags))]
  const programs = [...new Set(selected.flatMap(o => o.programs ?? []))]
  return { tags, programs, summary: `${tags.slice(0,3).join(', ') || 'Dengeli'} tatları; ${programs.slice(0,2).join(' ve ') || 'farklı Frosti programları'} ağırlıklı bir damak profili.` }
}

export function recommendRecipes(list: Recipe[], answers: Record<string,string[]>) {
  const profile = buildTasteProfile(answers)
  const avoidsNuts = answers.nuts?.includes('avoid')
  const dairyFree = answers.dairy?.includes('free')
  const caffeineFree = answers.caffeine?.includes('none')
  return [...list].map((recipe, order) => {
    let score = (recipe.berkScore ?? 55) / 20
    score += recipe.tags.filter(tag => profile.tags.includes(tag)).length * 4
    score += profile.programs.includes(recipe.programName) ? 5 : 0
    if (avoidsNuts && recipe.allergens.includes('Sert kabuklu yemiş')) score -= 100
    if (dairyFree && recipe.allergens.includes('Süt')) score -= 100
    if (caffeineFree && recipe.tags.includes('Kahve')) score -= 100
    return { recipe, score, order }
  }).sort((a,b) => b.score-a.score || a.order-b.order).slice(0,6).map(x => x.recipe)
}
