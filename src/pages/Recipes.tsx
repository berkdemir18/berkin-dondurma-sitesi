import { Search, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { UserDataProps } from '../App'
import { recipes, toggleInList } from '../App'
import PageHeader from '../components/PageHeader'
import RecipeCard from '../components/RecipeCard'
import { programs } from '../data/recipes'

export default function Recipes({ favorites, setFavorites, tried }: UserDataProps) {
  const [searchParams] = useSearchParams()
  const requestedProgram = searchParams.get('program')
  const initialCategory = programs.some(p => p[0] === requestedProgram) ? requestedProgram! : 'Tümü'
  const [query, setQuery] = useState(''); const [category, setCategory] = useState(initialCategory); const [sort, setSort] = useState('high'); const [tag, setTag] = useState('Tümü')
  const filtered = useMemo(() => recipes.filter(recipe => {
    const haystack = `${recipe.name} ${recipe.ingredients.join(' ')}`.toLocaleLowerCase('tr-TR')
    return (!query || haystack.includes(query.toLocaleLowerCase('tr-TR'))) && (category === 'Tümü' || recipe.category === category) && (tag === 'Tümü' || recipe.tags.includes(tag) || (tag === 'İlk 10' && recipe.rank <= 10))
  }).sort((a,b) => sort === 'low' ? a.score-b.score : sort === 'alpha' ? a.name.localeCompare(b.name, 'tr') : b.score-a.score), [query, category, sort, tag])
  return <div className="container page"><PageHeader eyebrow="Ara • filtrele • keşfet" title="Tüm Tarifler">İster “Oreo” yaz, ister program seç. Aradığın dondurmaya en kısa yoldan ulaş.</PageHeader>
    <section className="filter-panel"><label className="search"><Search/><span className="sr-only">Tarif veya malzeme ara</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Tarif veya malzeme ara…"/></label>
      <div className="filters"><label><SlidersHorizontal/><span>Kategori</span><select value={category} onChange={e => setCategory(e.target.value)}><option>Tümü</option>{programs.map(p => <option key={p[0]}>{p[0]}</option>)}</select></label><label><span>Sırala</span><select value={sort} onChange={e => setSort(e.target.value)}><option value="high">Puana göre: yüksek</option><option value="low">Puana göre: düşük</option><option value="alpha">Alfabetik</option></select></label></div>
      <div className="tag-filters">{['Tümü','İlk 10','Karamel','Kahve','Çikolata','Meyve'].map(item => <button className={tag === item ? 'active' : ''} onClick={() => setTag(item)} key={item}>{item}</button>)}</div>
    </section>
    <div className="results-title"><b>{filtered.length}</b> tarif bulundu</div>
    {filtered.length ? <div className="recipe-grid">{filtered.map(recipe => <RecipeCard key={recipe.slug} recipe={recipe} favorite={favorites.includes(recipe.slug)} tried={tried.includes(recipe.slug)} onFavorite={() => toggleInList(setFavorites, recipe.slug)}/>)}</div> : <div className="empty-state"><span>🍦</span><h2>Bu filtrede tarif yok.</h2><p>Arama kelimesini veya filtrelerini biraz gevşet.</p></div>}
  </div>
}
