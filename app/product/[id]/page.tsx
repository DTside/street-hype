import { supabase } from '@/lib/supabase';
import { Product } from '@/types/database';
import ProductView from '@/components/features/ProductView';
import { notFound } from 'next/navigation';

// В Next.js 15 params — это Promise!
interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductPage({ params }: PageProps) {
  // 1. ВАЖНО: Ждем разрешения промиса params
  const { id } = await params;

  // 2. Делаем запрос в базу
  const { data: product, error } = await supabase
    .from('products')
    .select(`*, variants (*)`)
    .eq('id', id)
    .single();

  if (error || !product) {
    return notFound();
  }

  const typedProduct = product as Product;

  return (
    <main className="min-h-screen bg-white py-12 md:py-20">
      <div className="container mx-auto px-6">
        <ProductView product={typedProduct} />
      </div>
    </main>
  );
}