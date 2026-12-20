'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { rs } from '@/lib/format';

const STEPS = [['new', 'New'], ['dispatched', 'Dispatched'], ['delivered', 'Delivered']];
const inp = 'border border-gold/50 bg-white px-3 py-2 w-full';

function Track() {
  const q = useSearchParams();
  const [num, setNum] = useState(q.get('order') || '');
  const [phone, setPhone] = useState(q.get('phone') || '');
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');

  async function find(n = num, p = phone) {
    setErr('');
    const { data, error } = await supabase.rpc('track_order', { p_order_number: Number(String(n).replace(/\D/g, '')), p_phone: p });
    if (error || !data) { setO(null); return setErr('No order found. Check the order number and phone.'); }
    setO(data);
  }
  useEffect(() => { if (q.get('order') && q.get('phone')) find(q.get('order'), q.get('phone')); }, []); // eslint-disable-line

  async function cancel() {
    const { error } = await supabase.rpc('cancel_my_order', { p_order_number: o.order_number, p_phone: phone });
    if (error) alert(error.message);
    find();
  }
  const at = o ? STEPS.findIndex(([k]) => k === o.status) : -1;

  return (
    <div className="mx-auto max-w-xl px-4 py-10 space-y-3">
      <h1 className="font-serif text-3xl text-maroon text-center">Track your order</h1>
      <input className={inp} placeholder="Order number (e.g. RN-1001)" value={num} onChange={(e) => setNum(e.target.value)} />
      <input className={inp} placeholder="Phone number used for the order" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button onClick={() => find()} className="w-full bg-maroon text-cream py-3 text-sm">Find order</button>
      {err && <p className="text-red-700 text-sm">{err}</p>}
      {o && (
        <div className="bg-white border border-gold/40 p-4 space-y-3">
          <p className="font-serif text-xl">Order RN-{o.order_number}</p>
          {o.status === 'cancelled' ? (
            <p className="text-maroon font-medium">Cancelled</p>
          ) : (
            <div className="flex gap-2">
              {STEPS.map(([k, label], i) => (
                <div key={k} className={`flex-1 text-center py-2 text-sm ${i <= at ? 'bg-maroon text-cream' : 'bg-gold/15'}`}>{label}</div>
              ))}
            </div>
          )}
          {o.courier && <p className="text-sm">Courier: {o.courier} {o.tracking_number}</p>}
          <ul className="text-sm">
            {o.items.map((i, k) => <li key={k}>{i.quantity} × {i.name} {[i.color, i.size].filter(Boolean).join(' ')}</li>)}
          </ul>
          <p>Total: <b>{rs(o.total)}</b> · {o.is_paid ? 'Paid' : 'Unpaid'}</p>
          {o.status === 'new' && <button onClick={cancel} className="text-maroon underline text-sm">Cancel this order</button>}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-10 text-center">Loading…</p>}><Track /></Suspense>;
}
