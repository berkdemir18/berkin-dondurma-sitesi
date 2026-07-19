import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { recipes } from '../App'
import PageHeader from '../components/PageHeader'
import { programs } from '../data/recipes'

export default function Programs() {
  const icons = ['🍦','🥛','🍋','🇮🇹','🥣','☕','🧊','🥤','🍨','🍓']
  return <div className="container page"><PageHeader eyebrow="Kumtel Frosti HFRO-01" title={`10 program, ${recipes.length} farklı seçenek`}>Hangi düğmenin ne işe yaradığını ve o programla hazırlayabileceğin tarifleri tek yerde gör.</PageHeader><div className="program-grid">{programs.map(([name, label, description], i) => { const count = recipes.filter(r => r.category === name).length; return <article key={name}><div className="program-top"><span className="program-icon">{icons[i]}</span><b>{String(i+1).padStart(2,'0')}</b></div><small>{label}</small><h2>{name}</h2><p>{description}</p><div className="program-footer"><span><strong>{count}</strong> tarif</span><Link to={`/tarifler?program=${encodeURIComponent(name)}`}>Tarifleri gör <ArrowRight/></Link></div></article>})}</div></div>
}
