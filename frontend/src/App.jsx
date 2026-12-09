import { API_BASE } from './api';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';

const CATEGORIES = ['All', 'Peripherals', 'Displays', 'Audio', 'Accessories', 'Storage', 'Furniture'];

export default function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [authModal, setAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ fullName: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [view, setView] = useState('store');
  const [orders, setOrders] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [address, setAddress] = useState('42 Anna Salai, Chennai, TN 600002');
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [toast, setToast] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', description: '', category: 'Peripherals', price: '', stock: '', rating: 4.8, imageUrl: 'https://unsplash.com' });

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const fetchProducts = async () => {
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('q', search.trim());
    const res = await fetch(`${import.meta.env.VITE_API_URL || ""}/api/products?${params.toString()}`);
    if (res.ok) setProducts(await res.json());
  };

  const fetchMyOrders = async () => {
    if (!user) return;
    const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/orders/my', { headers: { Authorization: `Bearer ${user.token}` } });
    if (res.ok) setOrders(await res.json());
  };

  const fetchAdminOrders = async () => {
    if (user?.role !== 'ADMIN') return;
    const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/admin/orders', { headers: { Authorization: `Bearer ${user.token}` } });
    if (res.ok) setAdminOrders(await res.json());
  };

  useEffect(() => { fetchProducts(); }, [category, search]);
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { if (view === 'orders') fetchMyOrders(); if (view === 'admin') fetchAdminOrders(); }, [view, user]);

  const addToCart = (p) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.id === p.id);
      if (ex) return ex.quantity >= p.stock ? prev : prev.map((i) => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...p, quantity: 1 }];
    });
    notify(`Added ${p.name} to cart`);
  };

  const updateQty = (id, delta) => setCart((prev) => prev.map((i) => i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i).filter((i) => i.quantity > 0));

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch(isRegister ? '/api/auth/register' : '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(authForm)
    });
    const data = await res.json();
    if (!res.ok) { setAuthError(data.error || 'Authentication failed'); return; }
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data); setAuthModal(false); notify(`Welcome, ${data.fullName}!`);
  };

  const logout = () => { localStorage.removeItem('user'); setUser(null); setView('store'); notify('Logged out'); };

  const handleCheckout = async () => {
    if (!user) { setCartOpen(false); setAuthModal(true); return; }
    const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/orders/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ shippingAddress: address, paymentMethod, items: cart.map((c) => ({ productId: c.id, quantity: c.quantity })) })
    });
    const data = await res.json();
    if (!res.ok) { notify(data.error || 'Checkout failed'); return; }
    setCart([]); setCartOpen(false); fetchProducts(); setView('orders'); notify(`Order ${data.orderNumber} placed!`);
  };

  const cancelOrder = async (id) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL || ""}/api/orders/${id}/cancel`, { method: 'PATCH', headers: { Authorization: `Bearer ${user.token}` } });
    if (res.ok) { fetchMyOrders(); notify('Order cancelled'); }
  };

  const updateOrderStatus = async (id, status) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL || ""}/api/admin/orders/${id}/status`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` }, body: JSON.stringify({ status })
    });
    if (res.ok) { fetchAdminOrders(); notify(`Order updated to ${status}`); }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/admin/products', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ ...newProduct, price: parseFloat(newProduct.price), stock: parseInt(newProduct.stock, 10) })
    });
    if (res.ok) {
      setNewProduct({ name: '', description: '', category: 'Peripherals', price: '', stock: '', rating: 4.8, imageUrl: 'https://unsplash.com' });
      fetchProducts(); notify('Product added');
    }
  };
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {toast && <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium">{toast}</div>}
      <Navbar view={view} setView={setView} search={search} setSearch={setSearch} user={user} logout={logout} cartCount={cartCount} setCartOpen={setCartOpen} setAuthModal={setAuthModal} />

      {view === 'store' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-wrap gap-2 mb-6">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-1.5 rounded-full text-sm font-medium cursor-pointer ${category === cat ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                <img src={p.imageUrl} alt={p.name} className="h-48 w-full object-cover bg-slate-100" />
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span className="uppercase font-semibold text-indigo-600">{p.category}</span>
                    <span>★ {p.rating}</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 line-clamp-1">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{p.description}</p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold">₹{p.price.toLocaleString('en-IN')}</span>
                      <span className="block text-[11px] text-slate-400">{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>
                    </div>
                    <button disabled={p.stock <= 0} onClick={() => addToCart(p)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:bg-slate-300 cursor-pointer">+ Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {view === 'orders' && (
        <main className="max-w-4xl mx-auto px-4 py-8 space-y-4">
          <h2 className="text-2xl font-bold">My Orders</h2>
          {orders.length === 0 ? <p className="text-slate-500">No orders yet.</p> : orders.map((o) => (
            <div key={o.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="font-bold text-indigo-600">{o.orderNumber}</span>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">{o.status}</span>
                  {o.status === 'PLACED' && <button onClick={() => cancelOrder(o.id)} className="text-xs text-rose-600 hover:underline cursor-pointer">Cancel</button>}
                </div>
              </div>
              {o.items?.map((it) => <div key={it.id} className="flex justify-between text-sm"><span>{it.productName} × {it.quantity}</span><span>₹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}</span></div>)}
              <div className="border-t pt-2 flex justify-between text-sm font-bold"><span className="font-normal text-slate-500">{o.shippingAddress}</span><span>Total: ₹{o.totalAmount.toLocaleString('en-IN')}</span></div>
            </div>
          ))}
        </main>
      )}

      {view === 'admin' && user?.role === 'ADMIN' && (
        <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleAddProduct} className="bg-white p-6 rounded-2xl border border-slate-200 h-fit space-y-3">
            <h3 className="text-lg font-bold">Add Product</h3>
            <input required placeholder="Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <textarea required placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">{CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}</select>
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" placeholder="Price (₹)" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input required type="number" placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm cursor-pointer">Publish</button>
          </form>
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-lg font-bold">All Customer Orders ({adminOrders.length})</h3>
            {adminOrders.map((o) => (
              <div key={o.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
                <div><p className="font-bold text-sm">{o.orderNumber} — {o.userEmail}</p><p className="text-xs text-slate-500">₹{o.totalAmount.toLocaleString('en-IN')} • {o.shippingAddress}</p></div>
                <div className="flex gap-2 items-center">
                  <span className="text-xs font-bold px-2 py-1 rounded bg-slate-100">{o.status}</span>
                  {['SHIPPED', 'DELIVERED'].map((st) => <button key={st} onClick={() => updateOrderStatus(o.id, st)} className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 text-xs cursor-pointer">Mark {st}</button>)}
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {cartOpen && <CartDrawer cart={cart} cartCount={cartCount} cartTotal={cartTotal} updateQty={updateQty} address={address} setAddress={setAddress} paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod} handleCheckout={handleCheckout} user={user} onClose={() => setCartOpen(false)} />}
      {authModal && <AuthModal isRegister={isRegister} setIsRegister={setIsRegister} authForm={authForm} setAuthForm={setAuthForm} authError={authError} handleAuth={handleAuth} onClose={() => setAuthModal(false)} />}
    </div>
  );
}
