import { Dices, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { UserDataProps } from '../App'
import { recipes, toggleInList } from '../App'
import PageHeader from '../components/PageHeader'
import RecipeCard from '../components/RecipeCard'
import { programs, type Recipe } from '../data/recipes'

export default function RandomRecipe({ favorites, setFavorites, tried }: UserDataProps) {
  const [category, setCategory] = useState('Tümü'); const [choice, setChoice] = useState<Recipe | null>(null)
  const choose = () => { const pool = recipes.filter(r => (category === 'Tümü' || r.category === category) && (r.berkScore ?? 0) >= 60); const fallback = recipes.filter(r => category === 'Tümü' || r.category === category); const source = pool.length ? pool : fallback; setChoice(source[Math.floor(Math.random() * source.length)]) }
  return <div className="container page random-page"><PageHeader eyebrow="Kararsızlığa kesin çözüm" title="Bugün Ne Yapsam?">Programını seç, gerisini lezzet piyangosuna bırak. Sistem önceliği yüksek puanlı tariflere verir.</PageHeader><section className="random-picker"><div className="dice-art"><Dices/><Sparkles/></div><label><span>Hangi program olsun?</span><select value={category} onChange={e => setCategory(e.target.value)}><option>Tümü</option>{programs.map(p => <option key={p[0]}>{p[0]}</option>)}</select></label><button className="button primary" onClick={choose}><Dices/> Tarifimi Seç</button></section>{choice && <div className="random-result"><span className="eyebrow">Bugünün şanslısı</span><RecipeCard recipe={choice} favorite={favorites.includes(choice.slug)} tried={tried.includes(choice.slug)} onFavorite={() => toggleInList(setFavorites, choice.slug)}/></div>}</div>
}
