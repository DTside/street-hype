import { supabase } from '@/lib/supabase';
import ProductCard from '@/components/features/ProductCard';
import { Product } from '@/types/database';
import MotionGrid, { MotionItem } from '@/components/ui/MotionGrid';
import Hero3D from '@/components/features/Hero3D'; // <--- 1. ИМПОРТ

export const revalidate = 0;

export default async function Home() {
  const { data: products } = await supabase.from('products').select(`*, variants (*)`);
  const typedProducts = products as Product[];

  return (
    <main className="min-h-screen bg-neutral-50 text-slate-900 font-sans">
      
      {/* HERO SECTION (Увеличим высоту для 3D) */}
      <section className="relative bg-black text-white py-24 md:py-36 overflow-hidden">
        
        {/* --- 2. ВСТАВЛЯЕМ 3D КРОССОВОК ЗДЕСЬ --- */}
        <Hero3D />
        {/* --------------------------------------- */}

        {/* Фон (Градиент) */}
        <div className="absolute top-0 right-0 w-full md:w-2/3 h-full bg-gradient-to-l from-blue-900/30 to-transparent pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>

        {/* Текстовый контент (добавим z-10 чтобы был поверх 3D) */}
        <div className="container mx-auto px-6 relative z-10">
            <span className="inline-block px-3 py-1 mb-4 border border-white/20 rounded-full text-xs font-bold uppercase tracking-[0.2em] text-blue-400 animate-in fade-in slide-in-from-bottom-4 duration-700">
                New Collection
            </span>
            <h2 className="text-5xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-6 animate-in fade-in slide-in-from-left duration-700 delay-100 max-w-2xl">
                THE DROP <br />
                IS <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">LIVE</span>
            </h2>
            <p className="text-gray-400 max-w-md text-lg mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                Exclusive sneakers. Limited stock. 15-minute reservation timer active.
            </p>
        </div>
      </section>

      {/* СЕТКА ТОВАРОВ С АНИМАЦИЕЙ */}
      <div className="container mx-auto px-6 py-16">
        <h3 className="text-2xl font-black uppercase tracking-tight mb-8">Trending Now</h3>
        
        {/* Заменяем обычный div на MotionGrid */}
        <MotionGrid>
          {typedProducts?.map((product) => (
            // Оборачиваем карточку
            <MotionItem key={product.id}>
                <ProductCard product={product} />
            </MotionItem>
          ))}
        </MotionGrid>

      </div>
    </main>
  );
}