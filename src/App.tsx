import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import Layout from './components/Layout'
import { applyRecipeCatalog, recipes } from './data/recipes'
import { useLocalStorage } from './hooks/useLocalStorage'
import Home from './pages/Home'
import Ranking from './pages/Ranking'
import Recipes from './pages/Recipes'
import RecipeDetail from './pages/RecipeDetail'
import Programs from './pages/Programs'
import Favorites from './pages/Favorites'
import RandomRecipe from './pages/RandomRecipe'
import AuthPage from './pages/AuthPage'
import Profile from './pages/Profile'
import Explore from './pages/Explore'
import TasteSurvey from './pages/TasteSurvey'
import Admin from './pages/Admin'
import { api, useAuth } from './auth/AuthContext'

export type UserDataProps = {
  favorites: string[]; setFavorites: React.Dispatch<React.SetStateAction<string[]>>
  tried: string[]; setTried: React.Dispatch<React.SetStateAction<string[]>>
  notes: Record<string, string>; setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>
}
export default function App() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useLocalStorage<string[]>('berk-favorites', [])
  const [tried, setTried] = useLocalStorage<string[]>('berk-tried', [])
  const [notes, setNotes] = useLocalStorage<Record<string, string>>('berk-notes', {})
  const [,setCatalogVersion]=useLocalStorage<number>('frosti-catalog-version',0)
  useEffect(()=>{api<Parameters<typeof applyRecipeCatalog>[0]>('/api/recipe-catalog').then(payload=>{applyRecipeCatalog(payload);setCatalogVersion(value=>value+1)}).catch(()=>{})},[])
  useEffect(() => {
    if (!user) return
    type Library = { favorites:Array<{recipeId:string}>; tried:Array<{recipeId:string;personalNote:string}> }
    api<Library>('/api/me/library').then(library => {
      const slugOf = (id:string) => recipes.find(recipe => recipe.id === id)?.slug
      const accountFavorites = library.favorites.map(x=>slugOf(x.recipeId)).filter((x):x is string=>Boolean(x))
      const accountTried = library.tried.map(x=>slugOf(x.recipeId)).filter((x):x is string=>Boolean(x))
      setFavorites(current=>[...new Set([...current,...accountFavorites])])
      setTried(current=>[...new Set([...current,...accountTried])])
      setNotes(current=>({...current,...Object.fromEntries(library.tried.flatMap(x=>{const slug=slugOf(x.recipeId);return slug?[[slug,x.personalNote]]:[]}))}))
    }).catch(()=>{})
  },[user?.id])
  const userData = { favorites, setFavorites, tried, setTried, notes, setNotes }
  return <Routes><Route element={<Layout/>}>
    <Route index element={<Home {...userData}/>}/><Route path="siralama" element={<Ranking {...userData}/>}/>
    <Route path="tarifler" element={<Recipes {...userData}/>}/><Route path="tarif/:slug" element={<RecipeDetail {...userData}/>}/>
    <Route path="programlar" element={<Programs/>}/><Route path="favoriler" element={<Favorites {...userData}/>}/>
    <Route path="bugun-ne-yapsam" element={<RandomRecipe {...userData}/>}/><Route path="kesfet" element={<Explore/>}/>
    <Route path="yeni-tatlar" element={<Recipes {...userData} initialUnrated/>}/><Route path="en-cok-puanlananlar" element={<Ranking {...userData}/>}/>
    <Route path="giris" element={<AuthPage mode="login"/>}/><Route path="kayit" element={<AuthPage mode="register"/>}/>
    <Route path="lezzet-anketi" element={<TasteSurvey/>}/>
    <Route path="yonetim" element={<Admin/>}/>
    <Route path="profil" element={<Profile {...userData}/>}/><Route path="profil/:username" element={<Profile {...userData}/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes>
}
export const toggleInList = (setter: React.Dispatch<React.SetStateAction<string[]>>, slug: string) => setter(current => current.includes(slug) ? current.filter(x => x !== slug) : [...current, slug])
export { recipes }
