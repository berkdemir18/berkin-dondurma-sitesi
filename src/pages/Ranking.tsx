import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { UserDataProps } from '../App'
import { recipes } from '../App'
import PageHeader from '../components/PageHeader'
import { Score } from '../components/RecipeCard'

const groups = [
  ['1–10', 'Mutlaka Denenmeli', 1, 10], ['11–20', 'Çok İyi Seçenekler', 11, 20],
  ['21–35', 'Denenebilir Seçenekler', 21, 35], ['36–52', 'Berk’in Damak Tadına Daha Uzak', 36, 52],
] as const

export default function Ranking({ tried }: UserDataProps) {
  return <div className="container page"><PageHeader eyebrow="52 lezzet • tek sıralama" title="Berk’in Dondurma Sıralaması">Karamel, kahve ve çikolata önde; meyveliler biraz geriden geliyor. Puanlar tamamen Berk’in damak tadına göre.</PageHeader>
    <div className="ranking-legend"><span><i className="dot top"/>90–100</span><span><i className="dot high"/>75–89</span><span><i className="dot mid"/>50–74</span><span><i className="dot low"/>0–49</span></div>
    {groups.map(([range, title, start, end]) => <section className="ranking-group" key={range}><div className="group-title"><span>{range}</span><h2>{title}</h2></div><div className="ranking-list">{recipes.filter(r => r.rank >= start && r.rank <= end).map(recipe => <Link to={`/tarif/${recipe.slug}`} className="ranking-row" key={recipe.slug}><span className="big-rank">#{String(recipe.rank).padStart(2, '0')}</span><div><div className="row-meta"><span>{recipe.category}</span>{tried.includes(recipe.slug) && <span>✓ Denendi</span>}</div><h3>{recipe.name}</h3><p>{recipe.description}</p></div><div className="row-score"><Score value={recipe.score}/><span className="mini-progress"><i style={{ width: `${recipe.score}%` }}/></span></div><ArrowUpRight className="row-arrow"/></Link>)}</div></section>)}
  </div>
}
