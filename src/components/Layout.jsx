import { Link, NavLink, Outlet } from 'react-router-dom'
import { CLUB } from '../config'
import { MODO_DEMO } from '../lib/api'

export default function Layout() {
  const nav = ({ isActive }) =>
    `text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${isActive ? 'text-white' : 'text-[#c9c8c3] hover:text-white'}`

  return (
    <div className="flex min-h-screen flex-col">
      {MODO_DEMO && (
        <div className="bg-gold px-4 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
          Demo · no es el sitio oficial del club · datos de prueba guardados en este navegador
        </div>
      )}

      <header className="h-[72px] border-b border-white/10 bg-ink text-white md:h-[88px]">
        <div className="mx-auto flex h-full w-[min(1440px,100%-40px)] items-center justify-between md:w-[min(1440px,100%-112px)]">
          <Link to="/convocatorias" className="inline-flex items-center gap-2.5" aria-label={`${CLUB.nombre}, convocatorias`}>
            <img
              src={CLUB.logo}
              alt=""
              width="46"
              height="46"
              className="size-[46px] object-contain [mask-image:radial-gradient(circle_closest-side,#000_60%,transparent_95%)] md:size-[54px]"
            />
            <span className="font-display text-[22px] font-black leading-[0.8] tracking-[0.04em] md:text-[25px]">
              {CLUB.nombreCorto}
              <small className="mt-1.5 block font-sans text-[8px] font-bold leading-none tracking-[0.15em]">{CLUB.subtitulo}</small>
            </span>
          </Link>

          <nav className="flex items-center gap-5 md:gap-9">
            <NavLink to="/convocatorias" className={nav} end>Convocatorias</NavLink>
            <NavLink to="/panel" className={nav}>Panel</NavLink>
            <a href={CLUB.sitio} className="hidden border border-white/35 px-[19px] py-4 text-[10px] font-bold uppercase tracking-[0.12em] sm:inline-block">
              Ir al sitio ↗
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-ink py-8 text-[12px] text-muted">
        <div className="mx-auto flex w-[min(1360px,100%-40px)] flex-wrap items-center justify-between gap-3 md:w-[min(1360px,100%-112px)]">
          <span className="font-display text-base font-black tracking-[0.04em] text-white">{CLUB.nombreCorto}</span>
          <span>Más que un club. Una pasión que nos une.</span>
        </div>
      </footer>
    </div>
  )
}
