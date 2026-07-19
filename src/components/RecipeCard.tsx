import { ArrowUpRight, Check, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Recipe } from '../data/recipes'
export function Score({ value }: { value: number | null }) {
  if (value === null) return <span className="score unrated"><b>Yeni</b><small>Puanlanmadı</small></span>
  return <span className={`score score-${value >= 90 ? 'top' : value >= 75 ? 'high' : value >= 50 ? 'mid' : 'low'}`}><b>{value}</b><small>/100</small></span>
}
export default function RecipeCard({ recipe, favorite, tried, onFavorite }: { recipe: Recipe; favorite?: boolean; tried?: boolean; onFavorite?: () => void }) {
  return <article className={`recipe-card flavor-${recipe.tags[0]?.toLocaleLowerCase('tr-TR') || 'default'}`}><Link className="card-art" to={`/tarif/${recipe.slug}`} aria-label={`${recipe.name} tarifini aç`}>{recipe.image ? <img src={recipe.image} alt={recipe.imageAlt} width="960" height="720" loading="lazy"/> : <span className="photo-placeholder" role="img" aria-label={recipe.imageAlt}><i>Fotoğraf hazırlanıyor</i><b>{recipe.name}</b><small>Tarifin tüm ayrıntıları hazır</small></span>}{recipe.imageShared&&<em className="shared-photo">Ortak servis görseli</em>}</Link><div className="card-body">
    <div className="card-top"><span className="rank">{recipe.rank ? `#${String(recipe.rank).padStart(2,'0')}` : 'Henüz sırasız'}</span><Score value={recipe.berkScore}/></div><div className="chips"><span>{recipe.category}</span>{tried && <span className="tried"><Check/> Denendi</span>}</div><h3>{recipe.name}</h3><p>{recipe.description}</p><div className="card-actions"><Link to={`/tarif/${recipe.slug}`}>Tarifi Gör <ArrowUpRight/></Link>{onFavorite && <button className={favorite ? 'heart active' : 'heart'} onClick={onFavorite} aria-label={`${recipe.name} tarifini favorilere ${favorite ? 'çıkar' : 'ekle'}`}><Heart fill={favorite ? 'currentColor' : 'none'}/></button>}</div></div></article>
}
