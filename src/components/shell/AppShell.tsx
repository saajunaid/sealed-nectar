import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { Baby, BookOpenText, GraduationCap, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import type { SearchHit } from '../../lib/search'
import { useMode, useSaved, useSidebarCollapsed, useTheme } from '../../lib/storage'
import { NAV, TABS } from './nav'

function useApplyTheme() {
  const [theme] = useTheme()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const t = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = t
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#071411' : '#faf6ef')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

function currentTitle(path: string) {
  if (path.startsWith('/places/')) return 'Place'
  const hit = [...NAV].sort((a, b) => b.to.length - a.to.length).find((n) => (n.to === '/' ? path === '/' : path.startsWith(n.to)))
  return hit?.title ?? 'Seerah Explorer'
}

export function AppShell() {
  useApplyTheme()
  const [collapsed, setCollapsed] = useSidebarCollapsed()
  const [drawer, setDrawer] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const path = useRouterState({ select: (s) => s.location.pathname })
  const title = currentTitle(path)

  useEffect(() => { setDrawer(false); window.scrollTo(0, 0); document.title = `${title} · Seerah Explorer` }, [path, title])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target instanceof HTMLInputElement))) { e.preventDefault(); setSearchOpen(true) }
      if (e.key === 'Escape') setDrawer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      {drawer && <div className="backdrop" onClick={() => setDrawer(false)} aria-hidden />}
      <nav className={`sidebar ${drawer ? 'is-open' : ''}`} aria-label="Main">
        <div className="flex items-center gap-3 px-4 py-4 min-h-[64px]">
          <span lang="ar" dir="rtl" className="text-2xl text-primary leading-none" aria-hidden>ﷺ</span>
          {!collapsed && <span className="font-headline font-extrabold leading-tight">Seerah<br />Explorer</span>}
          <button type="button" className="btn btn-icon ml-auto sm:hidden" onClick={() => setDrawer(false)} aria-label="Close menu"><X aria-hidden /></button>
        </div>
        <div className="flex-1 py-2">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="nav-item" activeOptions={{ exact: n.to === '/' }} activeProps={{ 'aria-current': 'page', className: 'active' }}>
              <n.icon size={20} aria-hidden />
              <span className="nav-label">{n.label}</span>
              {collapsed && <span className="nav-tip" role="tooltip">{n.label}</span>}
            </Link>
          ))}
        </div>
        <button type="button" className="nav-item border-0 bg-transparent cursor-pointer hidden sm:flex" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}>
          {collapsed ? <PanelLeftOpen size={20} aria-hidden /> : <PanelLeftClose size={20} aria-hidden />}
          <span className="nav-label">Collapse</span>
        </button>
        <p className="nav-label text-xs text-ink-soft px-4 pb-4 mt-2">Guided by <em>The Sealed Nectar</em> (al-Mubarakpuri). Draft — awaiting review.</p>
      </nav>

      <div className="min-w-0 flex flex-col">
        <Header title={title} onMenu={() => setDrawer(true)} onSearch={() => setSearchOpen(true)} />
        <main id="main" tabIndex={-1} className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-6 outline-none">
          <Outlet />
        </main>
        <footer className="border-t border-line px-4 sm:px-8 py-6 text-sm text-ink-soft mb-16 sm:mb-0">
          <p className="m-0">Content guided by <em>The Sealed Nectar</em> (Ar-Raheeq al-Makhtum) by Safi-ur-Rahman al-Mubarakpuri — written in our own words, not reproduced. Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>. Photos: Wikimedia Commons, credited on each photo. <Link to="/about">About & sources</Link> · <Link to="/credits">Credits</Link>. Nothing you do here leaves your device.</p>
        </footer>
      </div>

      <nav className="bottom-tabs" aria-label="Quick">
        {TABS.map((t) => (
          <Link key={t.to} to={t.to} activeOptions={{ exact: t.to === '/' }} activeProps={{ className: 'active', 'aria-current': 'page' }}>
            <t.icon size={22} aria-hidden />
            {t.label}
          </Link>
        ))}
      </nav>
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
      <UpdateToast />
    </div>
  )
}

function Header({ title, onMenu, onSearch }: { title: string; onMenu: () => void; onSearch: () => void }) {
  const [mode, setMode] = useMode()
  const [theme, setTheme] = useTheme()
  const { saved } = useSaved()
  const isDark = typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
  return (
    <header className="app-header">
      <div className="flex items-center gap-2 px-3 sm:px-6 min-h-[64px]">
        <button type="button" className="btn btn-icon sm:hidden" onClick={onMenu} aria-label="Open menu"><Menu aria-hidden /></button>
        <p className="m-0 font-headline font-bold text-base sm:text-lg truncate flex-1" aria-hidden="true">{title}</p>
        <button type="button" className="btn btn-icon" onClick={onSearch} aria-label="Search people, events and places"><Search size={20} aria-hidden /></button>
        <Link to="/saved" className="btn hidden sm:inline-flex" aria-label={`Saved items: ${saved.length}`}>Saved <span className="tag">{saved.length}</span></Link>
        <div role="group" aria-label="Reading level" className="flex rounded-lg border border-line overflow-hidden">
          <button type="button" className="pill rounded-none border-0" aria-pressed={mode === 'kids'} onClick={() => setMode('kids')} title="Kids: short and simple"><Baby size={16} aria-hidden /><span className="hidden md:inline">Kids</span><span className="sr-only md:hidden">Kids</span></button>
          <button type="button" className="pill rounded-none border-0" aria-pressed={mode === 'deep'} onClick={() => setMode('deep')} title="Deep-dive: full detail"><GraduationCap size={16} aria-hidden /><span className="hidden md:inline">Deep-dive</span><span className="sr-only md:hidden">Deep-dive</span></button>
          <button type="button" className="pill rounded-none border-0" aria-pressed={mode === 'story'} onClick={() => setMode('story')} title="Story: illustrated comic narration"><BookOpenText size={16} aria-hidden /><span className="hidden md:inline">Story</span><span className="sr-only md:hidden">Story</span></button>
        </div>
        <button type="button" className="btn btn-icon" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'system' ? 'Following system theme' : undefined}>
          {isDark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
        </button>
      </div>
    </header>
  )
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<SearchHit[]>([])
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  useEffect(() => { input.current?.focus() }, [])
  // The search index (all content) loads only when search is opened.
  useEffect(() => { let live = true; import('../../lib/search').then(({ search }) => { if (live) { setHits(search(q)); setActive(0) } }); return () => { live = false } }, [q])
  const go = (h: SearchHit) => { onClose(); navigate({ to: h.to }) }
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 sm:pt-24" style={{ background: 'rgb(0 0 0 / 0.45)' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Search" className="card w-full max-w-xl p-4" onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose()
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
          if (e.key === 'Enter' && hits[active]) go(hits[active])
        }}>
        <label className="flex flex-col gap-1">
          <span className="label">Search people, events and places</span>
          <input ref={input} className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Hira, Bilal, Badr" role="combobox" aria-expanded={hits.length > 0} aria-controls="search-results" aria-activedescendant={hits[active] ? `hit-${active}` : undefined} />
        </label>
        <ul id="search-results" role="listbox" className="mt-3 max-h-[60vh] overflow-y-auto flex flex-col gap-1 p-0 list-none">
          {hits.map((h, i) => (
            <li key={`${h.kind}-${h.id}`} id={`hit-${i}`} role="option" aria-selected={i === active}>
              <button type="button" className={`w-full text-left p-3 rounded-lg border-0 cursor-pointer ${i === active ? 'bg-primary-soft' : 'bg-transparent'}`} onClick={() => go(h)} onMouseEnter={() => setActive(i)}>
                <span className="tag mr-2">{h.kind}</span><strong>{h.title}</strong>
                <span className="block text-sm text-ink-soft">{h.subtitle}</span>
              </button>
            </li>
          ))}
          {q && !hits.length && <li className="p-3 text-ink-soft">No matches.</li>}
        </ul>
      </div>
    </div>
  )
}

function UpdateToast() {
  const { needRefresh: [needRefresh, setNeedRefresh], offlineReady: [offlineReady, setOfflineReady], updateServiceWorker } = useRegisterSW()
  // "Ready offline" is informational: hide it after a few seconds. The update prompt stays until acted on.
  useEffect(() => {
    if (!offlineReady || needRefresh) return
    const t = setTimeout(() => setOfflineReady(false), 4000)
    return () => clearTimeout(t)
  }, [offlineReady, needRefresh, setOfflineReady])
  if (!needRefresh && !offlineReady) return null
  return (
    <div role="status" className="no-print card fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto z-[75] p-4 flex items-center gap-3 max-w-md">
      <span className="flex-1">{needRefresh ? 'A new version is available.' : 'Ready to work offline.'}</span>
      {needRefresh && <button type="button" className="btn btn-primary" onClick={() => updateServiceWorker(true)}>Reload</button>}
      <button type="button" className="btn" onClick={() => { setNeedRefresh(false); setOfflineReady(false) }}>Dismiss</button>
    </div>
  )
}
