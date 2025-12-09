'use client';

import { useState } from 'react';
import { Product, Variant } from '@/types/database';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, ChevronRight, ChevronLeft, Star, Truck, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const getSizeDetails = (us: number) => {
  return { uk: us - 0.5, eur: Math.round((us + 33) * 10) / 10 };
};

export default function ProductView({ product }: { product: Product }) {
  const { addToCart } = useCart();
  
  // Создаем массив картинок (Галерея + Главная, если галерея пустая)
  // Мы используем Set, чтобы убрать дубликаты, если главная картинка есть и в галерее
  const rawGallery = product.gallery_urls && product.gallery_urls.length > 0 
    ? product.gallery_urls 
    : [product.image_url, product.image_url, product.image_url]; // Заглушка если нет галереи
    
  const gallery = Array.from(new Set([product.image_url, ...rawGallery]));

  // Состояния
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [direction, setDirection] = useState(0); // Для направления анимации (+1 или -1)

  const sortedVariants = [...product.variants].sort((a, b) => a.size_us - b.size_us);
  const isButtonDisabled = !selectedVariant || selectedVariant.stock_quantity === 0 || isAdding;

  // --- ЛОГИКА СЛАЙДЕРА ---
  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentImageIndex((prev) => {
      let nextIndex = prev + newDirection;
      // Зацикливаем слайдер
      if (nextIndex < 0) nextIndex = gallery.length - 1;
      if (nextIndex >= gallery.length) nextIndex = 0;
      return nextIndex;
    });
  };

  // Варианты анимации для Framer Motion
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const handleBuy = async () => {
    if (!selectedVariant) return;
    setIsAdding(true);
    await addToCart(selectedVariant.id, product, selectedVariant.size_us);
    setIsAdding(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
      
      {/* ЛЕВАЯ КОЛОНКА: СЛАЙДЕР */}
      <div className="space-y-4 select-none"> {/* select-none чтобы текст не выделялся при свайпе */}
        
        {/* Область главной картинки */}
        <div className="aspect-square bg-gray-100 rounded-3xl overflow-hidden relative group touch-pan-y">
            
            {/* Картинка с анимацией */}
            <div className="w-full h-full flex items-center justify-center p-8 relative">
              <AnimatePresence initial={false} custom={direction} mode='popLayout'>
                <motion.img 
                  key={currentImageIndex} // Ключ важен для перерисовки
                  src={gallery[currentImageIndex]} 
                  alt={product.name}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 }
                  }}
                  drag="x" // Разрешаем тянуть по горизонтали
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={1}
                  onDragEnd={(e, { offset, velocity }) => {
                    const swipe = swipePower(offset.x, velocity.x);
                    if (swipe < -swipeConfidenceThreshold) {
                      paginate(1); // Свайп влево -> след слайд
                    } else if (swipe > swipeConfidenceThreshold) {
                      paginate(-1); // Свайп вправо -> пред слайд
                    }
                  }}
                  className="w-full h-full object-contain mix-blend-multiply absolute inset-0 p-8 cursor-grab active:cursor-grabbing"
                />
              </AnimatePresence>
            </div>

            {/* Бренд (Лейбл) */}
            <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider pointer-events-none">
                {product.brand}
            </div>

            {/* СТРЕЛКИ НАВИГАЦИИ (Появляются при наведении на десктопе, всегда видны на мобиле если нужно) */}
            <button 
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow-sm opacity-0 group-hover:opacity-100"
                onClick={() => paginate(-1)}
            >
                <ChevronLeft size={20} />
            </button>
            
            <button 
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow-sm opacity-0 group-hover:opacity-100"
                onClick={() => paginate(1)}
            >
                <ChevronRight size={20} />
            </button>

            {/* Индикатор слайдов (точки внизу) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {gallery.map((_, idx) => (
                    <div 
                        key={idx}
                        className={clsx(
                            "w-1.5 h-1.5 rounded-full transition-all duration-300",
                            idx === currentImageIndex ? "bg-black w-4" : "bg-gray-300"
                        )}
                    />
                ))}
            </div>
        </div>

        {/* Миниатюры (Тамбнейлы) */}
        <div className="grid grid-cols-5 gap-3">
            {gallery.map((img, idx) => (
                <button 
                    key={idx} 
                    onClick={() => {
                        setDirection(idx > currentImageIndex ? 1 : -1);
                        setCurrentImageIndex(idx);
                    }}
                    className={clsx(
                        "aspect-square rounded-xl bg-gray-50 border-2 overflow-hidden transition-all relative",
                        idx === currentImageIndex ? "border-black ring-1 ring-black ring-offset-1" : "border-transparent hover:border-gray-200"
                    )}
                >
                    <img src={img} className="w-full h-full object-contain mix-blend-multiply p-1.5" />
                    {/* Затемнение неактивных */}
                    {idx !== currentImageIndex && (
                        <div className="absolute inset-0 bg-white/30" />
                    )}
                </button>
            ))}
        </div>
      </div>

      {/* ПРАВАЯ КОЛОНКА: ИНФОРМАЦИЯ (Без изменений) */}
      <div className="flex flex-col py-2">
         {/* Хлебные крошки */}
<div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">
   {/* ... */}
</div>

<h1 className="text-4xl md:text-5xl font-black italic tracking-tighter mb-2 leading-[0.9]">
   {product.name}
</h1>

<div className="flex items-center gap-4 mb-6">
   <span className="text-3xl font-bold">${product.price}</span>
   <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">
       <Star size={12} fill="currentColor" /> 4.9/5 Rating
   </div>
</div>

{/* --- НОВОЕ: ОПИСАНИЕ ТОВАРА --- */}
<div className="mb-8">
    <h4 className="font-bold text-sm mb-2">Description</h4>
    <p className="text-gray-600 text-sm leading-relaxed">
        {product.description || "No description available for this exclusive drop."}
    </p>
</div>

         {/* Выбор размера */}
         <div className="mb-8">
            <div className="flex justify-between mb-3">
                <span className="font-bold text-sm">Select Size (US)</span>
                {selectedVariant && (
                    <span className="text-sm font-mono text-gray-500">
                        UK {getSizeDetails(selectedVariant.size_us).uk} / EUR {getSizeDetails(selectedVariant.size_us).eur}
                    </span>
                )}
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {sortedVariants.map((variant) => {
                    const isOutOfStock = variant.stock_quantity === 0;
                    const isSelected = selectedVariant?.id === variant.id;
                    return (
                        <button
                            key={variant.id}
                            onClick={() => !isOutOfStock && setSelectedVariant(variant)}
                            disabled={isOutOfStock}
                            className={clsx(
                                "py-3 rounded-xl font-bold text-sm border transition-all",
                                isSelected ? "bg-black text-white border-black shadow-lg" : "bg-white border-gray-200 text-gray-900 hover:border-black",
                                isOutOfStock && "opacity-40 bg-gray-50 cursor-not-allowed decoration-slice line-through"
                            )}
                        >
                            {variant.size_us}
                        </button>
                    )
                })}
            </div>
            {selectedVariant?.stock_quantity === 0 && (
                <div className="text-red-500 text-sm font-bold mt-2">Currently Out of Stock</div>
            )}
         </div>

         {/* Кнопка Купить */}
         <button
            disabled={isButtonDisabled}
            onClick={handleBuy}
            className={clsx(
                "w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all mb-8",
                !isButtonDisabled 
                ? "bg-black text-white hover:scale-[1.02] active:scale-95 shadow-xl shadow-black/20" 
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            )}
         >
            {isAdding ? 'Processing...' : (
                <>Add to Cart <ShoppingBag /></>
            )}
         </button>

         {/* Инфо-блока */}
         <div className="space-y-4 border-t border-gray-100 pt-6">
            <div className="flex gap-4">
                <div className="bg-blue-50 p-3 rounded-full text-blue-600 h-fit"><Truck size={20} /></div>
                <div>
                    <h4 className="font-bold text-sm">Free Express Shipping</h4>
                    <p className="text-xs text-gray-500 mt-1">On all orders over $200. Delivered in 2-4 business days.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <div className="bg-purple-50 p-3 rounded-full text-purple-600 h-fit"><ShieldCheck size={20} /></div>
                <div>
                    <h4 className="font-bold text-sm">Authenticity Guaranteed</h4>
                    <p className="text-xs text-gray-500 mt-1">Verified by our expert team. Double-checked before shipping.</p>
                </div>
            </div>
         </div>

      </div>
    </div>
  );
}