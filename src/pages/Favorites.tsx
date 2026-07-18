import { Heart } from 'lucide-react'
import type { UserDataProps } from '../App'
import { recipes, toggleInList } from '../App'
import PageHeader from '../components/PageHeader'
import RecipeCard from '../components/RecipeCard'

export default function Favorites({ favorites, setFavorites, tried }: UserDataProps) {
  const list = recipes.filter(recipe => favorites.includes(recipe.slug))
  return <div className="container page"><PageHeader eyebrow="Cihazında saklanır" title="Favorilerim">Canın çektiğinde tekrar arama derdi yok. Kalbine dokunduğun tarifler burada.</PageHeader>{list.length ? <div className="recipe-grid">{list.map(recipe => <RecipeCard key={recipe.slug} recipe={recipe} favorite tried={tried.includes(recipe.slug)} onFavorite={() => toggleInList(setFavorites, recipe.slug)}/>)}</div> : <div className="empty-state"><Heart/><h2>Henüz favorin yok.</h2><p>Tarif kartlarındaki kalbe dokun; en sevdiklerin burada toplansın.</p></div>}</div>
}
