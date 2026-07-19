import { ArrowRight, Dices, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { recipeStats, recipes } from '../data/recipes'
import PageHeader from '../components/PageHeader'

export default function Explore() {
  const day = recipes[new Date().getDate() % recipes.length]
  return <div className="container page"><PageHeader eyebrow="Yeni bir kaşık seç" title="Keşfet">Karar vermeyi kolaylaştıran, gerçek veriden oluşan koleksiyonlar.</PageHeader><div className="explore-lead"><div><Sparkles/><small>Günün tarifi</small><h2>{day.name}</h2><p>{day.description}</p><Link className="button primary" to={`/tarif/${day.slug}`}>Tarife git <ArrowRight/></Link></div><Link to="/bugun-ne-yapsam" className="spin-card"><Dices/><h2>Lezzet çarkını çevir</h2><p>Programını seç; sana yüksek puanlı bir tarif bulalım.</p></Link></div>
    <section className="collection-rail"><div><h2>En yüksek Berk puanlılar</h2><Link to="/en-cok-puanlananlar">Tümünü gör</Link></div>{recipeStats.topTen.slice(0, 5).map(r => <Link key={r.id} to={`/tarif/${r.slug}`}><span>#{r.rank}</span><h3>{r.name}</h3><b>{r.berkScore}</b></Link>)}</section>
    <section className="collection-rail"><div><h2>Yeni ve henüz puanlanmamış tatlar</h2><Link to="/yeni-tatlar">Tümünü gör</Link></div>{recipes.filter(r => r.berkScore === null).slice(0, 5).map(r => <Link key={r.id} to={`/tarif/${r.slug}`}><span>{r.programName}</span><h3>{r.name}</h3><b>Yeni</b></Link>)}</section></div>
}
