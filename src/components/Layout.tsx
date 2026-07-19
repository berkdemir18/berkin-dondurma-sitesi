import { Heart, IceCreamBowl, LogIn, Menu, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { recipeStats } from '../data/recipes'
const links = [['/', 'Ana Sayfa'], ['/siralama', 'Sıralama'], ['/tarifler', 'Tarifler'], ['/programlar', 'Programlar'], ['/kesfet', 'Keşfet'], ['/favoriler', 'Favorilerim']]
export default function Layout() {
  const [open, setOpen] = useState(false); const location = useLocation(); const { user } = useAuth()
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }, [location.pathname])
  return <div className="site-shell"><header className="navbar"><NavLink to="/" className="brand" aria-label="Berk'in Dondurma Rehberi ana sayfa"><span className="brand-mark"><IceCreamBowl/></span><span>Berk’in <b>Dondurma Rehberi</b></span></NavLink>
    <button className="menu-button" onClick={() => setOpen(v => !v)} aria-label="Menüyü aç" aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Ana menü">{links.map(([to,label]) => <NavLink key={to} to={to} end={to === '/'}>{label === 'Favorilerim' && <Heart/>}{label}</NavLink>)}
      {user ? <NavLink className="profile-link" to="/profil"><span>{user.username[0].toLocaleUpperCase('tr-TR')}</span>{user.username}</NavLink> : <><NavLink to="/giris"><LogIn/>Giriş Yap</NavLink><NavLink className="nav-signup" to="/kayit">Kayıt Ol</NavLink></>}</nav></header>
    <main><Outlet/></main><footer><div><div className="footer-brand"><IceCreamBowl/> Berk’in Dondurma Rehberi</div><p>Kumtel Frosti HFRO-01 için kişisel tarif koleksiyonu.</p></div><div className="footer-stats"><span><b>{recipeStats.total}</b> tat</span><span><b>{recipeStats.rated}</b> puanlı</span><span><b>10</b> program</span></div><NavLink to="/profil"><UserRound/> Profil</NavLink></footer></div>
}
