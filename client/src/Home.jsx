import { money } from './api';
export default function Home({ products, cats, card, browse, under, go }) {
  const deals = products.filter(p => p.price <= 2000).slice(0, 3);
  return <>
    <section className="hero">
      <div><h1>Good things for everyday life</h1><p>Electronics, fashion and home essentials. Order online and pay in cash when they arrive.</p>
        <div className="actions"><button className="primary" onClick={() => browse('All')}>Shop all products</button><button className="ghost" onClick={() => browse(cats[0] || 'All')}>Explore categories</button></div></div>
      <div className="collage">{products.slice(0, 4).map(p => <button key={p._id} data-cat={p.category} onClick={() => browse(p.category)}><i>{p.icon}</i><span>{p.name}</span><b>{money(p.price)}</b></button>)}</div>
    </section>
    <dl className="figures"><div><dt>Products</dt><dd>{products.length}</dd></div><div><dt>Categories</dt><dd>{cats.length}</dd></div><div><dt>Payment</dt><dd>On delivery</dd></div></dl>
    <ul className="perks"><li><b>Cash on delivery</b>Pay when the parcel is in your hands.</li><li><b>Live stock</b>Order only what is available.</li><li><b>Order tracking</b>Check every order's status online.</li></ul>
    <h2>Shop by category</h2>
    <div className="cats">{cats.map(c => <button key={c} data-cat={c} onClick={() => browse(c)}><i>{products.find(p => p.category === c)?.icon}</i><b>{c}</b><span>{products.filter(p => p.category === c).length} products</span></button>)}</div>
    <div className="row"><h2>New arrivals</h2><button onClick={() => browse('All')}>View all</button></div>
    <div className="grid">{products.slice(0, 4).map(card)}</div>
    {deals.length > 0 && <section className="deals">
      <div><h2>Finds under {money(2000)}</h2><p>Useful picks that are easy on the budget.</p><button className="primary" onClick={() => under(2000)}>Shop under {money(2000)}</button></div>
      <ul>{deals.map(p => <li key={p._id}><i>{p.icon}</i><span>{p.name}</span><b>{money(p.price)}</b></li>)}</ul>
    </section>}
    <h2>How ordering works</h2>
    <ol className="steps"><li><b>Fill your cart</b>Pick what you need from the catalog.</li><li><b>Send your address</b>Log in and add a phone number and delivery address.</li><li><b>Pay on arrival</b>Hand over cash when the parcel reaches you.</li></ol>
    <h2>Common questions</h2>
    <div className="faq">{[['How do I pay?', 'In cash, when your order is delivered.'], ['Do I need an account?', 'Yes, you need one to place and track orders.'], ['Where can I see my order?', 'Open Orders in the top menu to see its current status.']].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    <section className="cta"><h2>Ready to find something?</h2><button className="primary" onClick={() => browse('All')}>Browse products</button><button className="ghost" onClick={() => go('register')}>Create an account</button></section>
  </>;
}
