'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner'; // Импорт уведомлений

type CartItem = {
  reservation_id: string;
  variant_id: string;
  reserved_until: string;
  product_name: string;
  price: number;
  size: number;
  image_url: string;
};

interface CartContextType {
  cart: CartItem[];
  addToCart: (variantId: string, product: any, size: number) => Promise<void>;
  removeFromCart: (reservationId: string) => Promise<void>;
  cartCount: number;
  isLoading: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const router = useRouter();

  const addToCart = async (variantId: string, product: any, size: number) => {
    setIsLoading(true);

    // 1. Проверяем пользователя
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setIsLoading(false);
      router.push('/login'); 
      return;
    }

    const userId = user.id;

    // 2. Бронируем товар в БД
    const { data, error } = await supabase.rpc('reserve_variant', {
      p_variant_id: variantId,
      p_user_id: userId
    });

    if (error) {
      console.error(error);
      // ЗАМЕНА 1: Ошибка сервера
      toast.error('Error reserving item', {
        description: error.message
      });
    } else if (data.success) {
      const newItem: CartItem = {
        reservation_id: data.reservation_id,
        variant_id: variantId,
        reserved_until: data.reserved_until,
        product_name: product.name,
        price: product.price,
        size: size,
        image_url: product.image_url
      };
      setCart((prev) => [...prev, newItem]);
      setIsCartOpen(true); 
      
      // ЗАМЕНА 2: Успешное бронирование
      toast.success(`Secured! Size ${size} reserved for 15m.`, {
        description: 'Complete checkout before timer expires.',
        duration: 3000,
      });

    } else {
      // ЗАМЕНА 3: Товар закончился (Sold Out)
      toast.error('Sold Out!', {
        description: 'Someone grabbed the last pair faster.',
      });
    }
    
    setIsLoading(false);
  };

  const removeFromCart = async (reservationId: string) => {
    await supabase.from('reservations').delete().eq('id', reservationId);
    setCart((prev) => prev.filter(item => item.reservation_id !== reservationId));
    toast('Item removed from cart'); // Можно добавить и сюда уведомление
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      cartCount: cart.length, 
      isLoading,
      isCartOpen, 
      openCart: () => setIsCartOpen(true), 
      closeCart: () => setIsCartOpen(false) 
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};