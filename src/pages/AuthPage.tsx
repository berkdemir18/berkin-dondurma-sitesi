import { Eye, EyeOff, IceCreamBowl } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register } = useAuth(); const navigate = useNavigate()
  const [username, setUsername] = useState(''); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('')
  const [remember, setRemember] = useState(true); const [show, setShow] = useState(false); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={user.surveyCompleted ? '/profil' : '/lezzet-anketi'} replace/>
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(''); if (mode === 'register' && password !== confirm) return setError('Şifreler birbiriyle eşleşmiyor.')
    setBusy(true); try { await (mode === 'login' ? login : register)(username, password, remember); navigate(mode === 'register' ? '/lezzet-anketi' : '/profil') } catch (e) { setError(e instanceof Error ? e.message : 'İşlem tamamlanamadı.') } finally { setBusy(false) } }
  const title = mode === 'login' ? 'Tekrar hoş geldin.' : 'Kendi lezzet arşivini oluştur.'
  return <div className="auth-page"><section className="auth-intro"><IceCreamBowl/><h1>{title}</h1><p>Favorilerin, denediğin tarifler, kişisel notların ve puanların yalnızca senin hesabında saklanır.</p></section><form className="auth-form" onSubmit={submit} noValidate><div><small>{mode === 'login' ? 'Hesabına giriş yap' : 'Ücretsiz hesap oluştur'}</small><h2>{mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}</h2></div>
    <label>Kullanıcı adı<input autoComplete="username" minLength={3} maxLength={20} required value={username} onChange={e => setUsername(e.target.value)} placeholder="berk_usta"/></label>
    <label>Şifre<span className="password-field"><input type={show ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={e => setPassword(e.target.value)}/><button type="button" onClick={() => setShow(v => !v)} aria-label={show ? 'Şifreyi gizle' : 'Şifreyi göster'}>{show ? <EyeOff/> : <Eye/>}</button></span></label>
    {mode === 'register' && <label>Şifre tekrarı<input type={show ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)}/></label>}
    <label className="check-row"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Beni hatırla</label>{error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary" disabled={busy}>{busy ? 'Lütfen bekle…' : mode === 'login' ? 'Giriş Yap' : 'Hesabımı Oluştur'}</button>
    <p>{mode === 'login' ? <>Hesabın yok mu? <Link to="/kayit">Kayıt ol</Link></> : <>Zaten hesabın var mı? <Link to="/giris">Giriş yap</Link></>}</p></form></div>
}
