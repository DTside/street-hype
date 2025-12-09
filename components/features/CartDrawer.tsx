'use client';

import { useCart } from '@/context/CartContext';
import { X, Trash2, Clock, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { differenceInSeconds, parseISO } from 'date-fns';
import { useRouter } from 'next/navigation';

// Маленький компонент таймера для каждого товара
function ReservationTimer({ reservedUntil, onExpire }: { reservedUntil: string, onExpire: () => void }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const end = parseISO(reservedUntil);
      const diff = differenceInSeconds(end, now);

      if (diff <= 0) {
        onExpire(); // Время вышло!
        return;
      }

      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setTimeLeft(`${minutes}:${seconds < 10 ? '0' : ''}${seconds}`);
      setIsUrgent(diff < 60); // Меньше минуты — красный цвет
    };

    updateTimer(); // Запуск сразу
    const interval = setInterval(updateTimer, 1000); // Обновляем каждую секунду

    return () => clearInterval(interval);
  }, [reservedUntil, onExpire]);

  return (
    <div className={clsx("flex items-center gap-1 text-xs font-mono font-bold", isUrgent ? "text-red-600 animate-pulse" : "text-blue-600")}>
      <Clock size={12} />
      <span>{timeLeft}</span>
    </div>
  );
}

export default function CartDrawer() {
    const router = useRouter();
  const { cart, removeFromCart, isCartOpen, closeCart } = useCart();
  const totalPrice = cart.reduce((acc, item) => acc + item.price, 0);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Затемнение фона */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Сама панель корзины */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Хедер корзины */}
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Your Bag ({cart.length})</h2>
          <button onClick={closeCart} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Список товаров */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-4">
              <ShoppingBagIcon />
              <p>Your bag is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.reservation_id} className="flex gap-4">
                {/* Картинка */}
                <div className="w-20 h-20 bg-gray-100 rounded-lg p-2 flex-shrink-0">
                  <img src={item.image_url} alt={item.product_name} className="w-full h-full object-contain mix-blend-multiply" />
                </div>
                
                {/* Инфо */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-sm leading-tight mb-1">{item.product_name}</h4>
                    <div className="text-xs text-gray-500 font-medium">Size: US {item.size}</div>
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col gap-1">
                      <span className="font-bold">${item.price}</span>
                      {/* ТАЙМЕР */}
                      <ReservationTimer 
                        reservedUntil={item.reserved_until} 
                        onExpire={() => removeFromCart(item.reservation_id)} 
                      />
                    </div>
                    
                    <button 
                      onClick={() => removeFromCart(item.reservation_id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Футер с Итого */}
        {cart.length > 0 && (
          <div className="p-6 border-t bg-gray-50 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-bold">${totalPrice}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="flex justify-between text-xl font-black pt-4 border-t border-gray-200">
              <span>Total</span>
              <span>${totalPrice}</span>
            </div>

            <button 
  onClick={() => {
    closeCart(); // Закрыть шторку
    router.push('/checkout'); // Перелететь на страницу оплаты
  }}
  className="w-full bg-black text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors group"
>
  Checkout
  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
</button>
          </div>
        )}
      </div>
    </div>
  );
}

// Иконка для заглушки
function ShoppingBagIcon() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-20">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  );
}