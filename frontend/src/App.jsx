import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Sessions from '@/pages/Sessions';
import HeatmapPage from '@/pages/Heatmap';

const NAV_ITEMS = [
  { to: '/',        label: 'Sessions', icon: '◈' },
  { to: '/heatmap', label: 'Heatmap',  icon: '⬡' },
];

function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 z-10 flex h-screen w-[220px] shrink-0 hidden flex-col border-r border-gray-200 bg-white sm:flex">
      <div className="flex items-center gap-2.5 border-b border-gray-200 px-4 pt-5 pb-4">
        <span className="text-2xl leading-none text-blue-600" aria-hidden>⬡</span>
        <span className="text-[0.95rem] font-bold tracking-tight text-gray-900">CausalFunnel</span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 p-2.5" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-slate-100 hover:text-gray-900 ${
                isActive ? 'bg-blue-100 font-semibold text-blue-600 hover:bg-blue-100 hover:text-blue-600' : 'text-gray-600'
              }`
            }
          >
            <span className="w-[18px] shrink-0 text-center text-base" aria-hidden>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-200 px-4 py-4">
        <a
          href="http://localhost:5173/demo.html"
          target="_blank"
          rel="noopener noreferrer"
          className="block text-xs text-gray-400 transition-colors hover:text-blue-600 hover:underline"
        >
          Open demo page ↗
        </a>
      </div>
    </aside>
  );
}

function Layout() {
  const location = useLocation();
  const current = NAV_ITEMS.find((n) =>
    n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to)
  );

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col sm:ml-[220px]">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-600">{current?.label ?? ''}</h2>
          <div className="h-2 w-2 rounded-full bg-green-600 shadow-[0_0_0_2px_#dcfce7]" title="API connected" />
        </header>
        <main className="w-full max-w-[1200px] flex-1 p-5 sm:p-8">
          <Routes>
            <Route path="/"        element={<Sessions />} />
            <Route path="/heatmap" element={<HeatmapPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}