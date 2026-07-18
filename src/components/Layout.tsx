import { Heart, IceCreamBowl, Menu, Shuffle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const links = [
  ['/', 'Ana Sayfa'], ['/siralama', 'Sıralama'], ['/tarifler', 'Tarifler'],
  ['/programlar', 'Programlar'], ['/favoriler', 'Favorilerim'], ['/bugun-ne-yapsam', 'Bugün Ne Yapsam?'],
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }, [location.pathname])
  return <div className="site-shell">
    <header className="navbar">
      <NavLink to="/" className="brand" aria-label="Berk'in Dondurma Rehberi ana sayfa">
        <span className="brand-mark"><IceCreamBowl size={20}/></span><span>Berk’in <b>Dondurma Rehberi</b></span>
      </NavLink>
      <button className="menu-button" onClick={() => setOpen(v => !v)} aria-label="Menüyü aç" aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
      <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Ana menü">
        {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label === 'Favorilerim' && <Heart size={15}/>} {label === 'Bugün Ne Yapsam?' && <Shuffle size={15}/>} {label}</NavLink>)}
      </nav>
    </header>
    <main><Outlet/></main>
    <footer>
      <div><div className="footer-brand"><IceCreamBowl/> Berk’in Dondurma Rehberi</div><p>Kumtel Frosti HFRO-01 için kişisel tarif koleksiyonu.</p></div>
      <div className="footer-stats"><span><b>52</b> tarif</span><span><b>10</b> program</span></div>
      <p className="footer-note">Tarifler kişisel damak tadına göre puanlanmıştır.</p>
    </footer>
  </div>
}
