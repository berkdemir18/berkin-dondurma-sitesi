import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { recipes } from './data/recipes'
import { useLocalStorage } from './hooks/useLocalStorage'
import Home from './pages/Home'
import Ranking from './pages/Ranking'
import Recipes from './pages/Recipes'
import RecipeDetail from './pages/RecipeDetail'
import Programs from './pages/Programs'
import Favorites from './pages/Favorites'
import RandomRecipe from './pages/RandomRecipe'

export type UserDataProps = {
  favorites: string[]; setFavorites: React.Dispatch<React.SetStateAction<string[]>>
  tried: string[]; setTried: React.Dispatch<React.SetStateAction<string[]>>
  notes: Record<string, string>; setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>
}

export default function App() {
  const [favorites, setFavorites] = useLocalStorage<string[]>('berk-favorites', [])
  const [tried, setTried] = useLocalStorage<string[]>('berk-tried', [])
  const [notes, setNotes] = useLocalStorage<Record<string, string>>('berk-notes', {})
  const userData = { favorites, setFavorites, tried, setTried, notes, setNotes }
  return <Routes><Route element={<Layout/>}>
    <Route index element={<Home {...userData}/>}/>
    <Route path="siralama" element={<Ranking {...userData}/>}/>
    <Route path="tarifler" element={<Recipes {...userData}/>}/>
    <Route path="tarif/:slug" element={<RecipeDetail {...userData}/>}/>
    <Route path="programlar" element={<Programs/>}/>
    <Route path="favoriler" element={<Favorites {...userData}/>}/>
    <Route path="bugun-ne-yapsam" element={<RandomRecipe {...userData}/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes>
}

export const toggleInList = (setter: React.Dispatch<React.SetStateAction<string[]>>, slug: string) => setter(current => current.includes(slug) ? current.filter(x => x !== slug) : [...current, slug])
export { recipes }
