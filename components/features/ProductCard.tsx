'use client';

import { useState } from 'react';
import { Product, Variant } from '@/types/database';
import { ShoppingBag, CheckCircle2, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { useCart } from '@/context/CartContext';
import Link from 'next/link'; // Импорт уже был, но убедились что он есть

const getSizeDetails = (us: number) => {
  return { uk: us - 0.5, eur: Math.round((us + 33) * 10) / 10 };
};

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const sortedVariants = [...product.variants].sort((a, b) => a.size_us - b.size_us);
  
  const isAnyStock = sortedVariants.some(v => v.stock_quantity > 0);
  const isButtonDisabled = !selectedVariant || selectedVariant.stock_quantity === 0 || isAdding;

  const handleBuy = async () => {
    if (!selectedVariant) return;
    setIsAdding(true);
    await addToCart(selectedVariant.id, product, selectedVariant.size_us);
    setIsAdding(false);
  };

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-transparent hover:border-black/5 hover:shadow-2xl transition-all duration-500 ease-out hover:-translate-y-1">
      
      {/* --- НАЧАЛО ССЫЛКИ (Картинка + Описание) --- */}
      <Link href={`/product/${product.id}`} className="block relative cursor-pointer">
          
          {/* Бейджик "Verified" */}
          <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur px-2 py-1 rounded-full flex items-center gap-1 shadow-sm border border-gray-100">
            <CheckCircle2 size={12} className="text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-800">Verified</span>
          </div>

          {/* Изображение */}
          <div className="aspect-[4/3] w-full relative bg-gray-50 overflow-hidden">
            {!isAnyStock && (
                <div className="absolute inset-0 bg-white/60 z-20 flex items-center justify-center">
                    <span className="bg-red-500 text-white px-3 py-1 text-sm font-bold uppercase -rotate-6">Sold Out</span>
                </div>
            )}
            <img 
              src={product.image_url} 
              alt={product.name}
              className={clsx(
                "object-contain w-full h-full p-6 mix-blend-multiply transition-transform duration-700 ease-in-out",
                !isAnyStock && "grayscale opacity-50",
                "group-hover:scale-110"
              )}
            />
          </div>

          {/* Текстовый контент (Бренд, Имя, Цена) */}
          <div className="px-5 pt-5 pb-2">
            <div className="mb-2">
              <div className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">
                {product.brand}
              </div>
              <h3 className="font-bold text-lg leading-6 text-gray-900 line-clamp-2 min-h-[3rem] group-hover:text-blue-600 transition-colors">
                {product.name}
              </h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl font-black text-black tracking-tight">${product.price}</span>
                <span className="text-xs text-gray-400 font-medium">USD</span>
              </div>
            </div>
          </div>
      </Link>
      {/* --- КОНЕЦ ССЫЛКИ --- */}

      {/* Интерактивная часть (Размеры и Кнопка) - остается снаружи ссылки */}
      <div className="p-5 pt-0 flex flex-col flex-grow">
        <div className="mt-auto">
            <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Select Size (US)</span>
                {selectedVariant && (
                    <span className="text-[10px] font-bold text-black animate-pulse">
                     EUR {getSizeDetails(selectedVariant.size_us).eur}
                    </span>
                )}
            </div>
            
            <div className="grid grid-cols-5 gap-1.5 mb-4">
            {sortedVariants.map((variant) => {
                const isOutOfStock = variant.stock_quantity === 0;
                const isSelected = selectedVariant?.id === variant.id;

                return (
                <button
                    key={variant.id}
                    onClick={() => !isOutOfStock && setSelectedVariant(variant)}
                    disabled={isOutOfStock}
                    className={clsx(
                    "h-8 flex items-center justify-center text-xs font-bold rounded border transition-all duration-200",
                    isSelected 
                        ? "border-black bg-black text-white shadow-lg shadow-black/20" 
                        : "border-gray-100 bg-white text-gray-900 hover:border-gray-300",
                    isOutOfStock && "opacity-30 cursor-not-allowed bg-gray-50 decoration-slate-400 line-through"
                    )}
                >
                    {variant.size_us}
                </button>
                );
            })}
            </div>

            {/* Кнопка действия с Лоадером */}
            <button
            disabled={isButtonDisabled}
            onClick={handleBuy}
            className={clsx(
                "w-full py-3.5 flex items-center justify-center gap-2 rounded-xl font-bold text-sm tracking-wide transition-all duration-300",
                !isButtonDisabled 
                ? "bg-black text-white shadow-xl shadow-black/10 hover:shadow-black/25 hover:-translate-y-0.5" 
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            )}
            >
            {isAdding ? (
                <Loader2 className="animate-spin" size={16} />
            ) : selectedVariant?.stock_quantity === 0 ? 'Out of Stock' : (
                <>Add to Cart <ShoppingBag size={16} strokeWidth={3} /></>
            )}
            </button>
        </div>
      </div>
    </div>
  );
}