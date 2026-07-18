import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { recipes } from '../App'
import PageHeader from '../components/PageHeader'
import { programs } from '../data/recipes'

export default function Programs() {
  const icons = ['🍦','🥛','🍋','🇮🇹','🥣','☕','🧊','🥤','🍨','🍓']
  return <div className="container page"><PageHeader eyebrow="Kumtel Frosti HFRO-01" title="10 program, 52 farklı fikir">Hangi düğmenin ne işe yaradığını ve o programla hazırlayabileceğin tarifleri tek yerde gör.</PageHeader><div className="program-grid">{programs.map(([name, description], i) => { const count = recipes.filter(r => r.category === name).length; return <article key={name}><div className="program-top"><span className="program-icon">{icons[i]}</span><b>0{i+1}</b></div><h2>{name}</h2><p>{description}</p><div className="program-footer"><span><strong>{count}</strong> tarif</span><Link to={`/tarifler?program=${encodeURIComponent(name)}`}>Tarifleri gör <ArrowRight/></Link></div></article>})}</div></div>
}
