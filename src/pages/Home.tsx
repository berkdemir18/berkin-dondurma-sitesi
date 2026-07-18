import { ArrowRight, Award, Coffee, Heart, IceCreamBowl, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { UserDataProps } from '../App'
import { recipes, toggleInList } from '../App'
import RecipeCard from '../components/RecipeCard'
import { generalNotes } from '../data/recipes'

export default function Home({ favorites, setFavorites, tried }: UserDataProps) {
  return <>
    <section className="hero container">
      <div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> Kişisel lezzet arşivi</span>
        <h1>Dondurmanın en <em>iyi hâli,</em><br/>Berk usulü.</h1>
        <p>Kumtel Frosti için 50+ tarif, kişisel lezzet puanları ve adım adım yapılışlar. İlk kaşıktan son kaşığa kadar ne yapacağın belli.</p>
        <div className="hero-actions"><Link className="button primary" to="/siralama">Sıralamayı Keşfet <ArrowRight size={17}/></Link><Link className="button secondary" to="/tarifler">Tüm Tarifleri Gör</Link></div>
        <div className="hero-stats"><span><b>52</b><small>Tarif</small></span><span><b>97<small>/100</small></b><small>En yüksek puan</small></span><span><b>Karamel</b><small>En sevilen tat</small></span><span><b>10</b><small>Program</small></span></div>
      </div>
      <div className="hero-visual" aria-label="Karamelli dondurma illüstrasyonu"><div className="sun-label">#1 FAVORİ</div><div className="scoop scoop-1"/><div className="scoop scoop-2"/><div className="scoop scoop-3"/><div className="cone"/><div className="caramel-line"/></div>
    </section>

    <section className="taste-strip"><div className="container"><div><span className="eyebrow">Damak tadı profili</span><h2>Ne sevdiğimiz belli.</h2></div><div className="taste-tags"><span><Star/> Karamel Favorisi</span><span><Coffee/> Kahve Sever</span><span>🍫 Çikolata Tutkunu</span><span>🧂 Tuzlu–Tatlı Dengesi</span><span><Sparkles/> Yeni Tatlara Açık</span></div></div></section>

    <section className="section container"><div className="section-heading"><div><span className="eyebrow"><Award size={14}/> Lezzet kürsüsü</span><h2>İlk 10 — Direkt buradan başla</h2><p>İlk denemede riske girmeye gerek yok. Bu liste seni üzmez.</p></div><Link to="/siralama">Tüm sıralama <ArrowRight size={16}/></Link></div>
      <div className="podium">{recipes.slice(0, 3).map((recipe, i) => <Link to={`/tarif/${recipe.slug}`} key={recipe.slug} className={`podium-card place-${i + 1}`}><span className="medal">{['🥇','🥈','🥉'][i]}</span><span className="podium-rank">0{i + 1}</span><small>{recipe.category}</small><h3>{recipe.name}</h3><p>{recipe.description}</p><strong>{recipe.score}<small>/100</small></strong></Link>)}</div>
      <div className="recipe-grid compact">{recipes.slice(3, 10).map(recipe => <RecipeCard key={recipe.slug} recipe={recipe} favorite={favorites.includes(recipe.slug)} tried={tried.includes(recipe.slug)} onFavorite={() => toggleInList(setFavorites, recipe.slug)}/>)}</div>
    </section>

    <section className="notes-section"><div className="container"><div className="section-heading"><div><span className="eyebrow"><IceCreamBowl size={14}/> Frosti notları</span><h2>Makineyi çalıştırmadan önce.</h2></div></div><div className="note-grid">{generalNotes.map(([title, note], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{note}</p></article>)}</div></div></section>
  </>
}
