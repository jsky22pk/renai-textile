'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { rs } from '@/lib/format';

const inp = 'border border-gold/50 bg-white px-3 py-2 w-full';
const btn = 'bg-maroon text-cream px-4 py-2 text-sm disabled:opacity-50';
const wa = (p) => { let d = (p || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '92' + d.slice(1); return 'https://wa.me/' + d; };
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const fx = (file) => crypto.randomUUID() + '.' + ((file.name.split('.').pop() || 'jpg').toLowerCase());

function Login({ denied, onDone }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  async function go(e) {
    e.preventDefault(); setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error) setErr(error.message); else onDone();
  }
  return (
    <form onSubmit={go} className="mx-auto max-w-sm p-8 space-y-3">
      <h1 className="font-serif text-2xl text-maroon">Admin login</h1>
      {denied && <p className="text-red-700 text-sm">This account is not an admin.</p>}
      <input className={inp} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={inp} type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
      {err && <p className="text-red-700 text-sm">{err}</p>}
      <button className={btn}>Sign in</button>
    </form>
  );
}

function Orders() {
  const [rows, setRows] = useState([]);
  const load = useCallback(async () => {
    const { data } = await supabase.from('orders').select('*, order_items(product_name, quantity, color, size)').order('created_at', { ascending: false }).limit(50);
    setRows(data || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function upd(id, patch) {
    const { error } = await supabase.from('orders').update(patch).eq('id', id);
    if (error) alert(error.message);
    load();
  }
  async function proof(path) {
    const { data } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 300);
    if (data) window.open(data.signedUrl);
  }
  return (
    <div className="space-y-3">
      {rows.length === 0 && <p className="text-ink/60">No orders yet.</p>}
      {rows.map((o) => (
        <div key={o.id} className="border border-gold/40 bg-white p-4 text-sm space-y-1">
          <div className="flex justify-between"><b>RN-{o.order_number} · {o.customer_name || 'Walk-in'}</b><span>{rs(o.total)}</span></div>
          <p className="text-ink/70">{o.channel} · {o.status} · {o.is_paid ? 'Paid' : 'Unpaid'} · {o.payment_method}</p>
          {o.customer_phone && <p>{o.customer_phone} · {o.address}, {o.city}</p>}
          <p>{o.order_items.map((i) => `${i.quantity}× ${i.product_name}${i.color ? ' ' + i.color : ''}${i.size ? ' ' + i.size : ''}`).join(', ')}</p>
          {o.tracking_number && <p>{o.courier} {o.tracking_number}</p>}
          <div className="pt-1 flex flex-wrap gap-2">
            {o.status === 'new' && <button className={btn} onClick={() => { const c = prompt('Courier name (e.g. TCS)'); if (c !== null) upd(o.id, { status: 'dispatched', courier: c, tracking_number: prompt('Tracking number (optional)') || '' }); }}>Dispatch</button>}
            {o.status === 'dispatched' && <button className={btn} onClick={() => upd(o.id, { status: 'delivered' })}>Delivered</button>}
            {(o.status === 'new' || o.status === 'dispatched') && <button className={btn} onClick={() => confirm('Cancel this order?') && upd(o.id, { status: 'cancelled' })}>Cancel</button>}
            {!o.is_paid && o.status !== 'cancelled' && <button className={btn} onClick={() => upd(o.id, { is_paid: true })}>Mark paid</button>}
            {o.payment_proof_path && <button className={btn} onClick={() => proof(o.payment_proof_path)}>Screenshot</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

function Sale() {
  const [ps, setPs] = useState([]);
  const [cart, setCart] = useState({});
  const [method, setMethod] = useState('cash');
  const [disc, setDisc] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(() => supabase.from('products').select('id,name,price,stock_count').eq('is_active', true).order('name').then(({ data }) => setPs(data || [])), []);
  useEffect(() => { load(); }, [load]);
  const lines = ps.filter((p) => cart[p.id]);
  const total = Math.max(0, lines.reduce((s, p) => s + p.price * cart[p.id], 0) - (Number(disc) || 0));
  const bump = (p, d) => setCart((c) => ({ ...c, [p.id]: Math.max(0, Math.min(p.stock_count, (c[p.id] || 0) + d)) }));
  async function done() {
    const { data, error } = await supabase.rpc('create_shop_sale', {
      p_items: lines.map((p) => ({ product_id: p.id, quantity: cart[p.id] })), p_method: method,
      p_discount: Number(disc) || 0, p_name: name || null, p_phone: phone || null,
    });
    if (error) return setMsg(error.message);
    setMsg('Sale saved: RN-' + data); setCart({}); setDisc(''); setName(''); setPhone(''); load();
  }
  return (
    <div className="space-y-3 max-w-xl">
      {ps.map((p) => (
        <div key={p.id} className="flex items-center justify-between bg-white border border-gold/40 p-2 text-sm">
          <span>{p.name} · {rs(p.price)} · {p.stock_count} left</span>
          <span className="flex items-center gap-2">
            <button className="border w-7 h-7" onClick={() => bump(p, -1)}>−</button>{cart[p.id] || 0}
            <button className="border w-7 h-7" onClick={() => bump(p, 1)}>+</button>
          </span>
        </div>
      ))}
      <select className={inp} value={method} onChange={(e) => setMethod(e.target.value)}>
        {['cash', 'card', 'easypaisa', 'jazzcash', 'bank_transfer'].map((m) => <option key={m}>{m}</option>)}
      </select>
      <input className={inp} placeholder="Discount (Rs)" value={disc} onChange={(e) => setDisc(e.target.value)} />
      <input className={inp} placeholder="Customer name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
      <input className={inp} placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button className={btn} disabled={lines.length === 0} onClick={done}>Complete sale · {rs(total)}</button>
      {msg && <p className="text-sm">{msg}</p>}
    </div>
  );
}

function Products() {
  const [cats, setCats] = useState([]);
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ name: '', category_id: '', price: '', fabric_note: '', colors: '', sizes: '' });
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => supabase.from('product_stock_report').select('*').order('name').then(({ data }) => setRows(data || [])), []);
  useEffect(() => { load(); supabase.from('categories').select('*').order('sort_order').then(({ data }) => setCats(data || [])); }, [load]);
  async function add(e) {
    e.preventDefault(); setMsg('Saving…');
    const photos = [];
    for (const file of files) {
      const path = fx(file);
      const up = await supabase.storage.from('product-photos').upload(path, file);
      if (up.error) return setMsg(up.error.message);
      photos.push(supabase.storage.from('product-photos').getPublicUrl(path).data.publicUrl);
    }
    const { error } = await supabase.from('products').insert({
      name: f.name, category_id: f.category_id || null, price: Number(f.price), fabric_note: f.fabric_note || null,
      colors: list(f.colors), sizes: list(f.sizes), photos,
    });
    if (error) return setMsg(error.message);
    setMsg('Product added. Now add its stock in the Stock in tab.');
    setF({ name: '', category_id: '', price: '', fabric_note: '', colors: '', sizes: '' }); setFiles([]); load();
  }
  return (
    <div className="space-y-6">
      <form onSubmit={add} className="max-w-xl space-y-2">
        <input className={inp} placeholder="Product name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <select className={inp} value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })}>
          <option value="">Category</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className={inp} placeholder="Price (Rs)" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} required />
        <input className={inp} placeholder="Fabric note (e.g. Pure cotton, hand tied)" value={f.fabric_note} onChange={(e) => setF({ ...f, fabric_note: e.target.value })} />
        <input className={inp} placeholder="Colours, separated by commas" value={f.colors} onChange={(e) => setF({ ...f, colors: e.target.value })} />
        <input className={inp} placeholder="Sizes, separated by commas" value={f.sizes} onChange={(e) => setF({ ...f, sizes: e.target.value })} />
        <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files])} />
        <button className={btn}>Add product</button>
        {msg && <p className="text-sm">{msg}</p>}
      </form>
      <table className="w-full text-sm bg-white">
        <thead><tr className="bg-maroon text-cream text-left"><th className="p-2">Item</th><th>Bought</th><th>Sold</th><th>In stock</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className={r.in_stock <= 3 ? 'bg-gold/20' : ''}><td className="p-2">{r.name}</td><td>{r.bought}</td><td>{r.sold}</td><td>{r.in_stock}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function StockIn() {
  const [ps, setPs] = useState([]);
  const [f, setF] = useState({ product_id: '', supplier_name: '', quantity: '', cost_per_piece: '' });
  const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('products').select('id,name,stock_count').order('name').then(({ data }) => setPs(data || [])); }, [msg]);
  async function save(e) {
    e.preventDefault();
    const { error } = await supabase.from('stock_entries').insert({
      product_id: f.product_id, supplier_name: f.supplier_name || null, quantity: Number(f.quantity), cost_per_piece: Number(f.cost_per_piece),
    });
    setMsg(error ? error.message : 'Stock added.');
    if (!error) setF({ ...f, quantity: '', cost_per_piece: '' });
  }
  return (
    <form onSubmit={save} className="max-w-xl space-y-2">
      <select className={inp} value={f.product_id} onChange={(e) => setF({ ...f, product_id: e.target.value })} required>
        <option value="">Product</option>
        {ps.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock_count} in stock)</option>)}
      </select>
      <input className={inp} placeholder="Supplier name" value={f.supplier_name} onChange={(e) => setF({ ...f, supplier_name: e.target.value })} />
      <input className={inp} placeholder="Quantity bought" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} required />
      <input className={inp} placeholder="Cost per piece (Rs)" value={f.cost_per_piece} onChange={(e) => setF({ ...f, cost_per_piece: e.target.value })} required />
      <button className={btn}>Save stock</button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}

function Reports() {
  const [m, setM] = useState([]);
  const [b, setB] = useState([]);
  const [c, setC] = useState([]);
  useEffect(() => {
    supabase.from('monthly_summary').select('*').then(({ data }) => setM(data || []));
    supabase.from('monthly_purchases').select('*').then(({ data }) => setB(data || []));
    supabase.from('customer_stats').select('*').order('total_spent', { ascending: false }).limit(30).then(({ data }) => setC(data || []));
  }, []);
  const bought = Object.fromEntries(b.map((x) => [x.month, x.bought]));
  return (
    <div className="space-y-8">
      <table className="w-full text-sm bg-white">
        <thead><tr className="bg-maroon text-cream text-left"><th className="p-2">Month</th><th>Orders</th><th>Sales</th><th>Bought</th><th>Profit</th></tr></thead>
        <tbody>{m.map((r) => (
          <tr key={r.month}><td className="p-2">{r.month}</td><td>{r.orders} ({r.shop_orders} shop)</td><td>{rs(r.sales)}</td><td>{rs(bought[r.month])}</td><td>{rs(r.profit)}</td></tr>
        ))}</tbody>
      </table>
      <div>
        <h2 className="font-serif text-xl text-maroon mb-2">Customers</h2>
        <table className="w-full text-sm bg-white">
          <thead><tr className="bg-maroon text-cream text-left"><th className="p-2">Name</th><th>Phone</th><th>Orders</th><th>Spent</th><th></th></tr></thead>
          <tbody>{c.map((r) => (
            <tr key={r.id}><td className="p-2">{r.name}</td><td>{r.phone}</td><td>{r.order_count}</td><td>{rs(r.total_spent)}</td>
              <td><a className="text-green-700 underline" href={wa(r.phone)} target="_blank" rel="noreferrer">WhatsApp</a></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

const TABS = [['orders', 'Orders', Orders], ['sale', 'Walk-in sale', Sale], ['products', 'Products', Products], ['stock', 'Stock in', StockIn], ['reports', 'Reports', Reports]];

export default function Admin() {
  const [state, setState] = useState('loading');
  const [tab, setTab] = useState('orders');
  const check = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setState('login');
    const { data } = await supabase.rpc('is_admin');
    setState(data ? 'ok' : 'denied');
  }, []);
  useEffect(() => { check(); }, [check]);
  if (state === 'loading') return <p className="p-8">Loading…</p>;
  if (state !== 'ok') return <Login denied={state === 'denied'} onDone={check} />;
  const Current = TABS.find((t) => t[0] === tab)[2];
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {TABS.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 text-sm border ${tab === k ? 'bg-maroon text-cream border-maroon' : 'border-gold/50'}`}>{label}</button>
        ))}
        <button className="ml-auto text-sm underline" onClick={async () => { await supabase.auth.signOut(); setState('login'); }}>Sign out</button>
      </div>
      <Current />
    </div>
  );
}
