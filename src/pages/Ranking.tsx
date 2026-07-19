import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { UserDataProps } from '../App'
import { recipes, recipeStats } from '../data/recipes'
import PageHeader from '../components/PageHeader'
import { Score } from '../components/RecipeCard'
export default function Ranking({ tried }: UserDataProps) {
  const rated = recipes.filter(r => r.rank !== null)
  return <div className="container page"><PageHeader eyebrow={`${recipeStats.rated} puanlı lezzet • temizlenmiş sıralama`} title="Berk’in Dondurma Sıralaması">Düzeltmeler ve tekrarlar temizlendikten sonra puana göre yeniden sıralandı. Eşit puanlarda kaynak görünme sırası korundu.</PageHeader><div className="ranking-legend"><span><i className="dot top"/>90–100</span><span><i className="dot high"/>75–89</span><span><i className="dot mid"/>50–74</span><span><i className="dot low"/>0–49</span></div><div className="ranking-list">{rated.map(recipe => <Link to={`/tarif/${recipe.slug}`} className="ranking-row" key={recipe.id}><span className="big-rank">#{String(recipe.rank).padStart(2,'0')}</span><div><div className="row-meta"><span>{recipe.category}</span>{tried.includes(recipe.slug) && <span>✓ Denendi</span>}</div><h3>{recipe.name}</h3><p>{recipe.berkComment}</p></div><div className="row-score"><Score value={recipe.berkScore}/><span className="mini-progress"><i style={{width:`${recipe.berkScore}%`}}/></span></div><ArrowUpRight className="row-arrow"/></Link>)}</div></div>
}
