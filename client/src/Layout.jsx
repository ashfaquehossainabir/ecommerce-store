const ICONS = { home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', shop: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', cart: 'M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01', saved: 'M12 20C-4 10 6-1 12 7c6-8 16 3 0 13z', orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6' };
const Icon = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[n]} /></svg>;
const Brand = ({ onClick }) => <button className="logo" onClick={onClick}><span>B</span>Bazaar</button>;

export function Header({ view, user, count, go, browse, orders, logout, saved, dark, setDark }) {
  const tabs = [['home', 'Home', () => go('home')], ['shop', 'Products', () => browse('All')], ['saved', 'Saved', () => go('saved')], ['cart', 'Cart', () => go('cart')], ['orders', 'Orders', orders]];
  const tab = ([v, label, fn]) => <button key={v} title={label} aria-label={v === 'cart' ? `Cart (${count})` : label} className={view === v ? 'on' : ''} aria-current={view === v ? 'page' : undefined} onClick={fn}><Icon n={v} /><span>{label}</span>{v === 'cart' && count > 0 && <em>{count}</em>}{v === 'saved' && saved > 0 && <em>{saved}</em>}</button>;
  return <>
    <div className="announce">Cash on delivery: pay when your order arrives</div>
    <header>
      <Brand onClick={() => go('home')} />
      <nav className="main-nav">{tabs.slice(0, 2).map(tab)}</nav>
      <div className="tools">
        {tabs.slice(2).map(tab)}
        <button aria-label="Switch colour theme" onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button>
        {user?.role === 'admin' && <button className={view === 'admin' ? 'on' : ''} onClick={() => go('admin')}>Dashboard</button>}
        {user ? <button className="account" onClick={logout}>Log out</button> : <button className="account" onClick={() => go('login')}>Log in</button>}
      </div>
    </header>
    <nav className="tabbar" aria-label="Quick menu">{tabs.map(tab)}</nav>
  </>;
}

export function Footer({ cats, user, go, browse, orders }) {
  return <footer>
    <div className="cols4">
      <div><Brand onClick={() => go('home')} /><p>Electronics, fashion and home essentials, delivered and paid for in cash.</p></div>
      <div><h4>Shop</h4><button onClick={() => browse('All')}>All products</button>{cats.map(c => <button key={c} onClick={() => browse(c)}>{c}</button>)}</div>
      <div><h4>Your account</h4><button onClick={() => go('cart')}>Cart</button><button onClick={orders}>Orders</button>{!user && <><button onClick={() => go('login')}>Log in</button><button onClick={() => go('register')}>Create account</button></>}</div>
      <div><h4>Good to know</h4><p>Pay in cash on delivery.</p><p>An account is needed to order.</p><p>Order status is shown under Orders.</p></div>
    </div>
    <p className="legal">© {new Date().getFullYear()} Bazaar</p>
  </footer>;
}
