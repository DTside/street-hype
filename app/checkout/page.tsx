'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, MapPin, CreditCard, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

// --- STRIPE IMPORTS ---
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripePaymentForm from '@/components/features/StripePaymentForm';

// Инициализируем Stripe (вне компонента, чтобы не пересоздавать)
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const NOVA_POSHTA_DATA: Record<string, string[]> = {
  'Kyiv': ['Department #1 (Cargo), Pirohivskyi shliakh, 135', 'Department #5, Fedorova, 32', 'Postomat #1023, Honchara 55'],
  'Lviv': ['Department #1, Horodotska, 355', 'Department #23, Svobody Ave, 12'],
  'Odesa': ['Department #3, Dalnytska, 25', 'Postomat #2201, Arcadia'],
  'Dnipro': ['Department #12, Yavornytskoho, 55'],
  'Kharkiv': ['Department #8, Sumska, 45'],
};
const CITIES = Object.keys(NOVA_POSHTA_DATA);

export default function CheckoutPage() {
  const { cart, isLoading, cartCount } = useCart();
  const router = useRouter();
  
  const [city, setCity] = useState(CITIES[0]);
  const [warehouse, setWarehouse] = useState(NOVA_POSHTA_DATA[CITIES[0]][0]);
  const [useBonus, setUseBonus] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bonusBalance, setBonusBalance] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);

  // --- Payment State ---
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('cod');
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUserId(user.id);
      const { data } = await supabase.from('profiles').select('bonus_balance').eq('id', user.id).single();
      if (data) setBonusBalance(data.bonus_balance);
    };
    fetchUser();
  }, [router]);

  // Расчеты
  const subtotal = cart.reduce((acc, item) => acc + item.price, 0);
  const maxBonusDiscount = Math.min(bonusBalance, subtotal * 0.3);
  const discount = useBonus ? maxBonusDiscount : 0;
  const total = subtotal - discount;

  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    setWarehouse(NOVA_POSHTA_DATA[newCity][0]);
  };

  // 1. Если выбрали Stripe — сразу просим у сервера секретный ключ
  useEffect(() => {
    if (paymentMethod === 'stripe' && total > 0) {
      fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      })
        .then((res) => res.json())
        .then((data) => setClientSecret(data.clientSecret));
    }
  }, [paymentMethod, total]);

  // 2. Функция создания заказа в БД (Вызывается либо кнопкой COD, либо после успеха Stripe)
  const createOrderInDb = async (paidStatus: string) => {
    if (!userId) return;
    setIsProcessing(true);

    const itemsPayload = cart.map(item => ({ reservation_id: item.reservation_id, variant_id: item.variant_id }));
    const shippingInfo = { city, warehouse, method: 'Nova Poshta' };

    const { data: orderId, error } = await supabase.rpc('create_order', {
      p_user_id: userId,
      p_items: itemsPayload,
      p_total_price: total,
      p_shipping_address: shippingInfo,
      p_bonus_used: useBonus ? Math.floor(discount) : 0
    });

    if (error) {
      toast.error('Order Failed', { description: error.message });
      setIsProcessing(false);
    } else {
      // Если оплачено картой — сразу обновляем статус на confirmed (или paid)
      if (paidStatus === 'paid') {
          await supabase.from('orders').update({ status: 'confirmed', is_legit_checked: false }).eq('id', orderId);
      }

      toast.success('Order Placed Successfully!', { description: `Order ID: #${orderId}`, duration: 4000 });
      setTimeout(() => { window.location.href = '/profile'; }, 1500);
    }
  };

  // 3. Обработчик обычной кнопки (только для COD)
  const handleCodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrderInDb('pending_check');
  };

  if (cartCount === 0 && !isProcessing) return <div className="min-h-screen flex items-center justify-center font-bold">Bag Empty.</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* ФОРМА */}
        <div className="space-y-6">
          <h1 className="text-3xl font-black italic tracking-tighter">CHECKOUT</h1>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm space-y-6">
            {/* Доставка */}
            <div>
              <h3 className="font-bold mb-4 flex items-center gap-2"><MapPin size={20} /> Shipping</h3>
              <div className="space-y-4">
                  <select value={city} onChange={(e) => handleCityChange(e.target.value)} className="w-full p-3 bg-gray-50 rounded-lg border border-gray-200 font-medium outline-none">
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={warehouse} onChange={(e) => setWarehouse(e.target.value)} className="w-full p-3 bg-gray-50 rounded-lg border border-gray-200 font-medium outline-none">
                      {NOVA_POSHTA_DATA[city].map(wh => <option key={wh} value={wh}>{wh}</option>)}
                  </select>
              </div>
            </div>

            <hr />

            {/* ОПЛАТА */}
            <div>
               <h3 className="font-bold mb-4 flex items-center gap-2"><CreditCard size={20} /> Payment Method</h3>
               
               <div className="grid grid-cols-2 gap-3">
                  {/* Кнопка COD */}
                  <button 
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 rounded-xl border-2 font-bold text-sm transition-all ${paymentMethod === 'cod' ? 'border-black bg-black text-white' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    💵 Cash on Delivery
                  </button>

                  {/* Кнопка Stripe */}
                  <button 
                    type="button"
                    onClick={() => setPaymentMethod('stripe')}
                    className={`p-4 rounded-xl border-2 font-bold text-sm transition-all ${paymentMethod === 'stripe' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    💳 Card (Stripe)
                  </button>
               </div>

               {/* Если выбран Stripe - показываем форму ввода карты */}
               {paymentMethod === 'stripe' && clientSecret && (
                  <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <StripePaymentForm amount={total} onSuccess={() => createOrderInDb('paid')} />
                  </Elements>
               )}
            </div>

            {/* БОНУСЫ */}
            <div className="flex items-center justify-between bg-black text-white p-4 rounded-xl">
               <div><div className="text-xs font-bold text-gray-400 uppercase">Hype Pass Balance</div><div className="font-mono text-xl">{bonusBalance} BP</div></div>
               <div className="flex items-center gap-3">
                 <label className="text-sm font-bold cursor-pointer" htmlFor="bonus">Use Bonuses</label>
                 <input id="bonus" type="checkbox" checked={useBonus} onChange={(e) => setUseBonus(e.target.checked)} className="w-5 h-5 accent-blue-500 cursor-pointer"/>
               </div>
            </div>

            {/* Кнопка подтверждения (ТОЛЬКО ДЛЯ COD) */}
            {paymentMethod === 'cod' && (
                <button 
                onClick={handleCodSubmit}
                disabled={isProcessing}
                className="w-full py-4 bg-black text-white font-bold text-lg rounded-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                >
                {isProcessing ? <Loader2 className="animate-spin" /> : 'Confirm Order (COD)'}
                </button>
            )}
          </div>
        </div>

        {/* ИТОГ (Правая колонка) */}
        <div>
           <div className="bg-white p-6 rounded-2xl shadow-sm sticky top-24">
              <h3 className="font-bold text-xl mb-6">Order Summary</h3>
              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto custom-scrollbar">
                {cart.map(item => (
                  <div key={item.reservation_id} className="flex gap-4">
                     <div className="w-16 h-16 bg-gray-100 rounded-md p-1 shrink-0"><img src={item.image_url} className="w-full h-full object-contain mix-blend-multiply" /></div>
                     <div><div className="font-bold text-sm line-clamp-1">{item.product_name}</div><div className="text-xs text-gray-500">Size: US {item.size}</div><div className="font-mono text-sm mt-1">${item.price}</div></div>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t pt-4">
                 <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span className="font-bold">${subtotal}</span></div>
                 {useBonus && <div className="flex justify-between text-sm text-blue-600"><span>Bonus Discount</span><span className="font-bold">-${discount.toFixed(2)}</span></div>}
                 <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span className="font-bold text-green-600">Free</span></div>
                 <div className="flex justify-between text-2xl font-black pt-2"><span>Total</span><span>${total.toFixed(2)}</span></div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}