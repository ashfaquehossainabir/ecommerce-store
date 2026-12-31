import { useEffect, useState } from 'react'; import { createRoot } from 'react-dom/client';
import { api, money } from './api'; import Admin from './Admin'; import './styles.css'; import Modal, { Confirm } from './Modal'; import Home from './Home'; import { Header, Footer } from './Layout';
const stored = () => { try { return JSON.parse(localStorage.cart) || {}; } catch { return {}; } };

const keep = (k, d) => { try { return JSON.parse(localStorage[k]) ?? d; } catch { return d; } };
function App() {
  const [user, setUser] = useState(null), [view, setView] = useState('home'), [products, setProducts] = useState([]);
  const [cart, setCart] = useState(stored), [q, setQ] = useState(''), [cat, setCat] = useState('All'), [sort, setSort] = useState('new'), [max, setMax] = useState(''), [inStock, setInStock] = useState(false);
  const [saved, setSaved] = useState(() => keep('saved', [])), [dark, setDark] = useState(() => keep('dark', false)), [pick, setPick] = useState(null), [panel, setPanel] = useState(false), [toast, setToast] = useState(''), [ask, setAsk] = useState(null), [checkout, setCheckout] = useState(false);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.dark = dark; localStorage.saved = JSON.stringify(saved); } catch {} }, [dark, saved]);
  const toggle = id => setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const cancel = async id => { try { await api(`/orders/${id}/cancel`, 'PATCH'); setMine(await api('/orders/mine')); await load(); } catch (e) { setMsg(e.message); } };
  const [msg, setMsg] = useState(''), [mine, setMine] = useState([]);
  const load = () => api('/products').then(setProducts).catch(e => setMsg(e.message));
  useEffect(() => { load(); api('/me').then(setUser).catch(() => {}); }, []);
  useEffect(() => { try { localStorage.cart = JSON.stringify(cart); } catch {} }, [cart]);
  const lines = products.filter(p => cart[p._id]).map(p => ({ ...p, qty: cart[p._id] }));
  const count = lines.reduce((s, l) => s + l.qty, 0), total = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const setQty = (p, n) => setCart(c => ({ ...c, [p._id]: Math.max(0, Math.min(n, p.stock)) }));
  const cats = [...new Set(products.map(p => p.category))];
  const shown = products.filter(p => (!max || p.price <= +max) && (!inStock || p.stock) && (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0);
  const submit = fn => async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); setMsg(''); try { await fn(f, e); } catch (x) { setMsg(x.message); } };
  const orders = async () => { if (!user) return setView('login'); try { setMine(await api('/orders/mine')); setView('orders'); } catch (e) { setMsg(e.message); } };
  const logout = async () => { await api('/logout', 'POST'); setUser(null); setView('shop'); };
  const go = v => { setMsg(''); setView(v); window.scrollTo(0, 0); };
  const browse = c => { setCat(c); setQ(''); setMax(''); setInStock(false); go('shop'); };
  const card = p => <article key={p._id}>
    <button className="art" data-cat={p.category} aria-label={'View ' + p.name} onClick={() => setPick(p)}>{p.icon}{p.stock > 0 && p.stock < 5 && <span className="badge">Only {p.stock} left</span>}</button>
    <button className="heart" aria-pressed={saved.includes(p._id)} aria-label={'Save ' + p.name} onClick={() => toggle(p._id)}>{saved.includes(p._id) ? '♥' : '♡'}</button>
    <small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p>
    <div className="row"><b>{money(p.price)}</b>{cart[p._id] ? <div className="stepper"><button aria-label={'Remove one ' + p.name} onClick={() => setQty(p, cart[p._id] - 1)}>−</button><span>{cart[p._id]} in cart</span><button aria-label={'Add one ' + p.name} disabled={cart[p._id] >= p.stock} onClick={() => setQty(p, cart[p._id] + 1)}>+</button></div>
      : <button className="primary" disabled={!p.stock} onClick={() => { setQty(p, 1); setToast(p.name + ' added to cart'); }}>{p.stock ? 'Add to cart' : 'Sold out'}</button>}</div>
  </article>;

  return <>
    <Header {...{ view, user, count, go, browse, orders, logout, dark, setDark }} saved={saved.length} />
    {msg && <p className="notice" role="status">{msg}</p>}
    {view === 'admin' && user?.role === 'admin' ? <Admin onChange={load} /> : <main key={view} className="page">
      {view === 'home' && <Home {...{ products, cats, card, browse, go }} under={n => { browse('All'); setMax(String(n)); }} />}
      {view === 'shop' && <>
        <div className="banner"><div><h1>{cat === 'All' ? 'All products' : cat}</h1><p>{shown.length} {shown.length === 1 ? 'item' : 'items'} to choose from, paid for on delivery.</p></div>
          {(q || max || inStock || cat !== 'All') && <button onClick={() => browse('All')}>Clear filters</button>}</div>
        <button className="filter-toggle" aria-expanded={panel} onClick={() => setPanel(!panel)}>{panel ? 'Hide filters' : 'Show filters'}</button>
        <div className="catalog">
          <div className={panel ? 'side open' : 'side'}>
            <input aria-label="Search products" placeholder="Search products" value={q} onChange={e => setQ(e.target.value)} />
            <div className="chips">{['All', ...cats].map(c => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
            <input type="number" min="0" aria-label="Maximum price" placeholder="Maximum price" value={max} onChange={e => setMax(e.target.value)} />
            <label><input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} /> In stock only</label>
          </div>
          <div>
            <div className="row"><span>Showing {shown.length} of {products.length}</span><select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
            <div className="grid">{shown.map(card)}</div>
            {!shown.length && <p>No products match. Clear a filter or try another search.</p>}
          </div>
        </div>
      </>}
      {view === 'saved' && <><h1>Saved items</h1><div className="grid">{products.filter(p => saved.includes(p._id)).map(card)}</div>{!saved.length && <p>Nothing saved yet. Tap the heart on a product to keep it here.</p>}</>}
      {view === 'cart' && <section className="panel"><h2>Your cart</h2>
        {!lines.length ? <p>Your cart is empty. Add something from the shop.</p> : <>
          {lines.map(l => <div className="row" key={l._id}><span>{l.icon} {l.name}</span><span><button aria-label="Less" onClick={() => setQty(l, l.qty - 1)}>−</button> {l.qty} <button aria-label="More" onClick={() => setQty(l, l.qty + 1)}>+</button></span><b>{money(l.qty * l.price)}</b></div>)}
          <h3>Total {money(total)}</h3>
          <button className="primary wide" onClick={() => user ? setCheckout(true) : go('login')}>{user ? 'Checkout' : 'Log in to order'}</button>
        </>}</section>}
      {(view === 'login' || view === 'register') && <section className="panel"><h2>{view === 'login' ? 'Log in' : 'Create account'}</h2>
        <form key={view} onSubmit={submit(async f => { setUser(await api('/' + view, 'POST', f)); setView('shop'); })}>
          {view === 'register' && <input name="name" placeholder="Name" required />}
          <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" minLength="8" required />
          <button className="primary">{view === 'login' ? 'Log in' : 'Create account'}</button></form>
        <button onClick={() => go(view === 'login' ? 'register' : 'login')}>{view === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}</button></section>}
      {view === 'orders' && <section className="panel"><h2>Your orders</h2>{mine.map(o => <div className="order" key={o._id}>
        <div className="row"><span>{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</span><b>{money(o.total)}</b></div>
        {o.status === 'cancelled' ? <span className="tag cancelled">cancelled</span> : <ol className="track">{['pending', 'confirmed', 'shipped', 'delivered'].map((s, i, all) => <li key={s} className={i <= all.indexOf(o.status) ? 'done' : ''}>{s}</li>)}</ol>}
        <div className="modal-actions"><button onClick={() => { setCart(c => o.items.reduce((n, i) => { const p = products.find(x => x._id === i.product); return p?.stock ? { ...n, [p._id]: Math.min(i.qty, p.stock) } : n; }, c)); go('cart'); }}>Buy again</button>
        {o.status === 'pending' && <button onClick={() => setAsk({ title: 'Cancel this order?', text: 'The items will go back into stock.', yes: 'Cancel order', run: () => cancel(o._id) })}>Cancel order</button>}</div>
      </div>)}{!mine.length && <p>No orders yet.</p>}</section>}
    </main>}
    {ask && <Confirm ask={ask} onClose={() => setAsk(null)} />}
    {checkout && <Modal title="Checkout" onClose={() => setCheckout(false)}>
      {lines.map(l => <div className="row" key={l._id}><span>{l.icon} {l.name} × {l.qty}</span><b>{money(l.qty * l.price)}</b></div>)}
      <div className="row total"><span>Pay on delivery</span><b>{money(total)}</b></div>
      {msg && <p className="notice">{msg}</p>}
      <form onSubmit={submit(async f => { await api('/orders', 'POST', { ...f, items: lines.map(l => ({ id: l._id, qty: l.qty })) }); setCart({}); setCheckout(false); await load(); go('home'); setToast('Order placed'); })}>
        <input name="phone" type="tel" placeholder="Phone number" required /><textarea name="address" placeholder="Delivery address" required /><button className="primary">Place order</button></form>
    </Modal>}
    {toast && <div className="toast" role="status"><span>✓ {toast}</span><button onClick={() => { setToast(''); go('cart'); }}>View cart</button></div>}
    {pick && <dialog ref={d => d && !d.open && d.showModal()} onClose={() => setPick(null)}>
      <button className="close" onClick={() => setPick(null)}>Close</button>
      <div className="art" data-cat={pick.category}>{pick.icon}</div>
      <h2>{pick.name}</h2><p>{pick.description}</p><p>{pick.stock ? `${pick.stock} in stock` : 'Sold out'}</p>
      <div className="row"><b>{money(pick.price)}</b><button className="primary" disabled={(cart[pick._id] || 0) >= pick.stock} onClick={() => setQty(pick, (cart[pick._id] || 0) + 1)}>Add to cart ({cart[pick._id] || 0})</button></div>
    </dialog>}
    {view !== 'admin' && <Footer {...{ cats, user, go, browse, orders }} />}
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
