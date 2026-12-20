'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useCart, writeCart } from '@/lib/cart';
import { rs } from '@/lib/format';

const METHODS = [['cod', 'Cash on delivery'], ['easypaisa', 'Easypaisa'], ['jazzcash', 'JazzCash'], ['bank_transfer', 'Bank transfer']];
const inp = 'border border-gold/50 bg-white px-3 py-2 w-full';

export default function Checkout() {
  const items = useCart();
  const router = useRouter();
  const [s, setS] = useState(null);
  const [f, setF] = useState({ name: '', phone: '', address: '', city: '' });
  const [method, setMethod] = useState('cod');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { supabase.from('settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => setS(data)); }, []);

  const sub = items.reduce((t, x) => t + x.price * x.qty, 0);
  const delivery = s && !(s.free_delivery_over && sub >= Number(s.free_delivery_over)) ? Number(s.delivery_charge) : 0;
  const info = { easypaisa: [s?.easypaisa_number, s?.easypaisa_title], jazzcash: [s?.jazzcash_number, s?.jazzcash_title], bank_transfer: [s?.bank_details, ''] }[method];

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (!f.name || !f.phone || !f.address) return setErr('Please fill name, phone and address.');
    if (method !== 'cod' && !file) return setErr('Please upload your payment screenshot.');
    setBusy(true);
    let proof = null;
    if (file) {
      proof = crypto.randomUUID() + '.' + ((file.name.split('.').pop() || 'jpg').toLowerCase());
      const up = await supabase.storage.from('payment-proofs').upload(proof, file);
      if (up.error) { setBusy(false); return setErr('Screenshot upload failed: ' + up.error.message); }
    }
    const { data, error } = await supabase.rpc('place_order', {
      p_name: f.name, p_phone: f.phone, p_address: f.address, p_city: f.city, p_method: method,
      p_items: items.map((x) => ({ product_id: x.id, quantity: x.qty, color: x.color || null, size: x.size || null })),
      p_proof_path: proof,
    });
    setBusy(false);
    if (error) return setErr(error.message);
    writeCart([]);
    router.push(`/track?order=${data}&phone=${encodeURIComponent(f.phone)}`);
  }

  if (items.length === 0) return <p className="p-10 text-center">Your cart is empty.</p>;

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl px-4 py-10 space-y-3">
      <h1 className="font-serif text-3xl text-maroon text-center">Checkout</h1>
      <input className={inp} placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input className={inp} placeholder="Phone number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      <input className={inp} placeholder="Delivery address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
      <input className={inp} placeholder="City" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} />

      <p className="pt-2 font-serif text-maroon">Payment</p>
      {METHODS.map(([v, label]) => (
        <label key={v} className={`flex items-center gap-2 border p-3 ${method === v ? 'border-maroon bg-maroon/5' : 'border-gold/40'}`}>
          <input type="radio" checked={method === v} onChange={() => setMethod(v)} /> {label}
        </label>
      ))}
      {method !== 'cod' && (
        <div className="bg-gold/10 p-3 text-sm space-y-2">
          <p>Send {rs(sub + delivery)} to: <b>{info?.[0] || 'Account details coming soon'}</b> {info?.[1]}</p>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <p className="text-ink/60">Upload a screenshot of your payment.</p>
        </div>
      )}

      <div className="pt-2 text-right space-y-1">
        <p>Subtotal: {rs(sub)}</p>
        <p>Delivery: {rs(delivery)}</p>
        <p className="text-lg"><b>Total: {rs(sub + delivery)}</b></p>
      </div>
      {err && <p className="text-red-700 text-sm">{err}</p>}
      <button disabled={busy} className="w-full bg-gold text-maroon-dark py-3 uppercase tracking-widest text-sm disabled:opacity-50">
        {busy ? 'Placing order…' : 'Place order'}
      </button>
    </form>
  );
}
