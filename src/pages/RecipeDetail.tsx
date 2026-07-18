import { ArrowLeft, ArrowRight, Check, ChevronLeft, Heart, Lightbulb, ListChecks, Snowflake, StickyNote } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import type { UserDataProps } from '../App'
import { recipes, toggleInList } from '../App'
import { Score } from '../components/RecipeCard'

export default function RecipeDetail({ favorites, setFavorites, tried, setTried, notes, setNotes }: UserDataProps) {
  const { slug } = useParams(); const recipe = recipes.find(r => r.slug === slug)
  if (!recipe) return <Navigate to="/tarifler" replace/>
  const previous = recipes[recipe.rank - 2]; const next = recipes[recipe.rank]
  const favorite = favorites.includes(recipe.slug); const isTried = tried.includes(recipe.slug)
  return <div className="detail-page"><div className={`detail-hero flavor-${recipe.tags[0]?.toLocaleLowerCase('tr-TR') || 'default'}`}><div className="container"><Link className="back-link" to="/siralama"><ChevronLeft/> Sıralamaya dön</Link><div className="detail-hero-grid"><div><div className="detail-meta"><span>#{String(recipe.rank).padStart(2,'0')} sırada</span><span>Program {recipe.programNumber}</span><span>{recipe.category}</span></div><h1>{recipe.name}</h1><p>{recipe.description}</p><div className="detail-actions"><button className={favorite ? 'button favorite active' : 'button favorite'} onClick={() => toggleInList(setFavorites, recipe.slug)}><Heart fill={favorite ? 'currentColor':'none'}/> {favorite ? 'Favorilerde' : 'Favoriye Ekle'}</button><button className={isTried ? 'button tried active' : 'button tried'} onClick={() => toggleInList(setTried, recipe.slug)}><Check/> {isTried ? 'Denedim' : 'Denedim olarak işaretle'}</button></div></div><div className="detail-score"><Score value={recipe.score}/><span>Berk puanı</span></div></div></div></div>
    <div className="container recipe-content"><aside className="recipe-facts"><div><Snowflake/><span>Makine programı</span><b>{recipe.category}</b></div>{recipe.freezingTime && <div><span>⏱</span><span>Belirtilen süre</span><b>{recipe.freezingTime}</b></div>}<div><span>🏷</span><span>Lezzet profili</span><b>{recipe.tags.join(' • ') || 'Klasik'}</b></div></aside>
      <div className="recipe-columns"><section className="ingredients-panel"><div className="panel-title"><span>01</span><div><small>Hazırlık listesi</small><h2>Malzemeler</h2></div></div>{recipe.ingredients.length ? <div className="check-list">{recipe.ingredients.map((item, i) => <label key={`${item}-${i}`}><input type="checkbox"/><span>{item}</span></label>)}</div> : <p className="missing">Rehberde bu tarif için ayrı bir malzeme listesi verilmemiş.</p>}</section>
        <section className="instructions-panel"><div className="panel-title"><span>02</span><div><small>Adım adım</small><h2>Yapılışı</h2></div></div>{recipe.instructions.length ? <ol className="steps">{recipe.instructions.map((step, i) => <li key={i}><span>{String(i+1).padStart(2,'0')}</span><label><input type="checkbox"/><p>{step}</p></label></li>)}</ol> : <div className="missing"><ListChecks/><p>Kaynak rehberde bu tarif için ayrı yapılış adımı yazılmamış. Malzemeleri karıştırıp <b>{recipe.category}</b> programını kullan.</p></div>}
          {recipe.tips.length > 0 && <div className="tip-box"><Lightbulb/><div><b>Püf noktası</b><p>{recipe.tips.join(' ')}</p></div></div>}{recipe.mixIns.length > 0 && <div className="tip-box mix"><span>🍪</span><div><b>Mix-In</b><p>{recipe.mixIns.join(', ')}</p></div></div>}
        </section></div>
      <section className="personal-note"><StickyNote/><div><h3>Kendi notun</h3><p>Bu not yalnızca bu cihazda saklanır.</p></div><textarea aria-label="Tarif için kişisel not" placeholder="Örn. Bir dahaki sefere biraz daha az şeker…" value={notes[recipe.slug] ?? ''} onChange={e => setNotes(current => ({...current, [recipe.slug]: e.target.value}))}/></section>
      <nav className="recipe-pagination">{previous ? <Link to={`/tarif/${previous.slug}`}><ArrowLeft/><span><small>Önceki tarif</small>{previous.name}</span></Link> : <span/>}{next && <Link to={`/tarif/${next.slug}`}><span><small>Sonraki tarif</small>{next.name}</span><ArrowRight/></Link>}</nav>
    </div></div>
}
