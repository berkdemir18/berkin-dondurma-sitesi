import { ArrowUpRight, Check, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Recipe } from '../data/recipes'

export function Score({ value }: { value: number }) {
  return <span className={`score score-${value >= 90 ? 'top' : value >= 75 ? 'high' : value >= 50 ? 'mid' : 'low'}`}><b>{value}</b><small>/100</small></span>
}

export default function RecipeCard({ recipe, favorite, tried, onFavorite }: { recipe: Recipe; favorite?: boolean; tried?: boolean; onFavorite?: () => void }) {
  return <article className={`recipe-card flavor-${recipe.tags[0]?.toLocaleLowerCase('tr-TR') || 'default'}`}>
    <div className="card-art" aria-hidden="true"><span>{recipe.category === 'Frappe' || recipe.category.includes('İçecek') || recipe.category === 'Smoothie' ? '🥤' : recipe.category === 'Milkshake' ? '🍨' : '🍦'}</span></div>
    <div className="card-body">
      <div className="card-top"><span className="rank">#{String(recipe.rank).padStart(2, '0')}</span><Score value={recipe.score}/></div>
      <div className="chips"><span>{recipe.category}</span>{tried && <span className="tried"><Check size={12}/> Denendi</span>}</div>
      <h3>{recipe.name}</h3><p>{recipe.description}</p>
      <div className="card-actions">
        <Link to={`/tarif/${recipe.slug}`}>Tarifi Gör <ArrowUpRight size={16}/></Link>
        {onFavorite && <button className={favorite ? 'heart active' : 'heart'} onClick={onFavorite} aria-label={`${recipe.name} tarifini favorilere ${favorite ? 'çıkar' : 'ekle'}`}><Heart size={18} fill={favorite ? 'currentColor' : 'none'}/></button>}
      </div>
    </div>
  </article>
}
