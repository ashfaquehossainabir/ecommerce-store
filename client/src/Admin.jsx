import { useEffect, useState } from 'react'; import { api, money } from './api'; import Modal, { Confirm } from './Modal';
const STATUS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const TABS = { Overview: '◧', Orders: '🧾', Products: '📦', Customers: '👥' };
const Table = ({ head, rows, empty }) => rows.length ? <div className="card"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
  <tbody>{rows.map(([key, ...cells]) => <tr key={key}>{cells.map((c, i) => <td key={i} data-label={head[i]}>{c}</td>)}</tr>)}</tbody></table></div> : <p className="card">{empty}</p>;

export default function Admin({ onChange }) {
  const [d, setD] = useState(null), [tab, setTab] = useState('Overview'), [err, setErr] = useState(''), [q, setQ] = useState(''), [filter, setFilter] = useState('all'), [edit, setEdit] = useState(null), [view, setView] = useState(null), [ask, setAsk] = useState(null);
  const load = () => api('/admin/data').then(setD).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const act = async (...a) => { setErr(''); try { await api(...a); await load(); onChange(); return true; } catch (e) { setErr(e.message); } };
  if (!d) return <main>{err || 'Loading dashboard…'}</main>;
  const match = (...v) => v.join(' ').toLowerCase().includes(q.toLowerCase());
  const live = d.orders.filter(o => o.status !== 'cancelled'), low = d.products.filter(p => p.stock < 5);
  const value = live.reduce((s, o) => s + o.total, 0);
  const sold = {}; live.forEach(o => o.items.forEach(i => { sold[i.name] = (sold[i.name] || 0) + i.qty; }));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const save = async e => { e.preventDefault(); const body = Object.fromEntries(new FormData(e.target)); if (await act('/admin/products' + (edit._id ? '/' + edit._id : ''), edit._id ? 'PATCH' : 'POST', body)) setEdit(null); };
  const exportCsv = () => {
    const cell = v => { const s = String(v ?? ''); return '"' + (/^[=+\-@\t\r]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'; };
    const rows = [['Customer', 'Phone', 'Address', 'Total', 'Status'], ...d.orders.map(o => [o.user?.name, o.phone, o.address, o.total, o.status])];
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'orders.csv' }).click(); URL.revokeObjectURL(url);
  };
  const tag = s => <span className={'tag ' + s}>{s}</span>;
  return <div className="dash">
    <aside className="dside"><strong>Store admin</strong>{Object.entries(TABS).map(([t, icon]) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => { setTab(t); setQ(''); }}><i>{icon}</i>{t}</button>)}</aside>
    <main className="dmain">
      <div className="dhead"><div><h2>{tab}</h2><p>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
        {tab !== 'Overview' && <input aria-label="Search" placeholder={'Search ' + tab.toLowerCase()} value={q} onChange={e => setQ(e.target.value)} />}</div>
      {err && <p className="notice">{err}</p>}
      {tab === 'Overview' && <>
        <div className="kpis">{[['💰', 'Order value', money(value), 'Orders'], ['🧾', 'Orders', d.orders.length, 'Orders'], ['📈', 'Average order', money(live.length ? Math.round(value / live.length) : 0), 'Orders'], ['👥', 'Customers', d.customers.length, 'Customers']].map(([i, k, v, to]) => <button className="card" key={k} onClick={() => { setTab(to); setFilter('all'); }}><i>{i}</i><span>{k}</span><b>{v}</b></button>)}</div>
        <div className="panels">
          <section className="card"><h3>Orders by status</h3>{STATUS.map(s => { const n = d.orders.filter(o => o.status === s).length; return <button className="meter" key={s} title={'Show ' + s + ' orders'} onClick={() => { setTab('Orders'); setFilter(s); }}><span>{s}</span><div><div style={{ width: n / (d.orders.length || 1) * 100 + '%' }} /></div><b>{n}</b></button>; })}</section>
          <section className="card"><h3>Top products</h3>{top.map(([n, c]) => <div className="row" key={n}><span>{n}</span><b>{c} sold</b></div>)}{!top.length && <p>No sales yet.</p>}</section>
          <section className="card"><h3>Recent orders</h3>{d.orders.slice(0, 5).map(o => <div className="row" key={o._id}><span>{o.user?.name}</span>{tag(o.status)}<b>{money(o.total)}</b></div>)}{!d.orders.length && <p>No orders yet.</p>}</section>
          <section className="card"><h3>Restock soon</h3>{low.map(p => <div className="row" key={p._id}><span>{p.icon} {p.name}</span><b>{p.stock} left</b></div>)}{!low.length && <p>Stock levels are fine.</p>}</section>
        </div></>}
      {tab === 'Orders' && <>
        <div className="filters">{['all', ...STATUS].map(s => <button key={s} className={s === filter ? 'on' : ''} onClick={() => setFilter(s)}>{s}</button>)}<button onClick={exportCsv}>Export all as CSV</button></div>
        <Table head={['Customer', 'Items', 'Total', 'Status', 'Details']} empty="No orders match." rows={d.orders.filter(o => (filter === 'all' || o.status === filter) && match(o.user?.name, o.phone, ...o.items.map(i => i.name))).map(o => [o._id, <b>{o.user?.name}</b>, o.items.map(i => `${i.name} × ${i.qty}`).join(', '), money(o.total),
          <select aria-label="Order status" value={o.status} disabled={o.status === 'cancelled'} onChange={e => act('/admin/orders/' + o._id, 'PATCH', { status: e.target.value })}>{STATUS.map(s => <option key={s}>{s}</option>)}</select>, <button onClick={() => setView(o)}>Details</button>])} /></>}
      {tab === 'Products' && <>
        <div className="addbar"><button className="primary" onClick={() => setEdit({})}>Add product</button></div>
        <Table head={['Product', 'Category', 'Price', 'Stock', 'Action']} empty="No products match." rows={d.products.filter(p => match(p.name, p.category)).map(p => [p._id, <b>{p.icon} {p.name}</b>, p.category, money(p.price), <span className={p.stock < 5 ? 'tag pending' : 'tag delivered'}>{p.stock} in stock</span>,
          <span className="actions"><button onClick={() => setEdit(p)}>Edit</button><button onClick={() => setAsk({ title: 'Delete product?', text: p.name + ' will be removed from the store.', yes: 'Delete', run: () => act('/admin/products/' + p._id, 'DELETE') })}>Delete</button></span>])} /></>}
      {tab === 'Customers' && <Table head={['Customer', 'Segment', 'Orders', 'Spent', 'Follow-up note']} empty="No customers match." rows={d.customers.filter(c => match(c.name, c.email, c.segment)).map(c => [c._id, <span><b>{c.name}</b><br />{c.email}</span>, tag(c.segment), c.orders, money(c.spent),
        <textarea aria-label={'Notes on ' + c.name} placeholder="Add a note" defaultValue={c.notes} onBlur={e => e.target.value !== c.notes && act('/admin/customers/' + c._id, 'PATCH', { notes: e.target.value })} />])} />}
      {edit && <Modal title={edit._id ? 'Edit product' : 'New product'} onClose={() => setEdit(null)}>
        <form onSubmit={save}>{[['name', 'Name'], ['category', 'Category'], ['price', 'Price'], ['stock', 'Stock'], ['icon', 'Emoji']].map(([n, l]) => <label key={n}>{l}<input name={n} type={n === 'price' || n === 'stock' ? 'number' : 'text'} min="0" defaultValue={edit[n] ?? ''} required={n !== 'icon'} /></label>)}
          {err && <p className="notice">{err}</p>}<button className="primary">Save product</button></form></Modal>}
      {view && <Modal title="Order details" onClose={() => setView(null)}>
        <p><b>{view.user?.name}</b><br />{view.user?.email}<br />{view.phone}<br />{view.address}</p>
        {view.items.map(i => <div className="row" key={i.name}><span>{i.name} × {i.qty}</span>{i.price != null && <b>{money(i.price * i.qty)}</b>}</div>)}
        <div className="row total">{tag(view.status)}<b>{money(view.total)}</b></div></Modal>}
      {ask && <Confirm ask={ask} onClose={() => setAsk(null)} />}
    </main></div>;
}
