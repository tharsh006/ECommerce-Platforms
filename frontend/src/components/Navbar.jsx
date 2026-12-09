export default function Navbar({ view, setView, search, setSearch, user, logout, cartCount, setCartOpen, setAuthModal }) {
  const storeName = import.meta.env.VITE_STORE_NAME || 'E-Commerce';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button onClick={() => setView('store')} className="text-xl font-bold tracking-tight text-indigo-600 cursor-pointer">
          {storeName}
        </button>

        {view === 'store' && (
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="hidden md:block w-96 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}

        <div className="flex items-center gap-3 text-sm font-medium">
          <button onClick={() => setView('store')} className={`px-3 py-1.5 rounded-lg cursor-pointer ${view === 'store' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
            Store
          </button>
          {user && (
            <button onClick={() => setView('orders')} className={`px-3 py-1.5 rounded-lg cursor-pointer ${view === 'orders' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              My Orders
            </button>
          )}
          {user?.role === 'ADMIN' && (
            <button onClick={() => setView('admin')} className={`px-3 py-1.5 rounded-lg cursor-pointer ${view === 'admin' ? 'bg-amber-50 text-amber-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              Admin
            </button>
          )}
          <button onClick={() => setCartOpen(true)} className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer">
            Cart ({cartCount})
          </button>
          {user ? (
            <button onClick={logout} className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer">
              Logout ({user.fullName.split(' ')[0]})
            </button>
          ) : (
            <button onClick={() => setAuthModal(true)} className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer">
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
