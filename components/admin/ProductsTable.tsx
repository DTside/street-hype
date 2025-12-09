'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Edit, Trash2, MoreHorizontal, Plus } from 'lucide-react';
import { toast } from 'sonner';
import CreateDropModal from './CreateDropModal';

export default function ProductsTable({ products }: { products: any[] }) {
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure? This will delete the product permanently.')) return;
    
    const { error } = await supabase.from('products').delete().eq('id', id);
    
    if (error) {
        toast.error('Failed to delete', { description: error.message });
    } else {
        toast.success('Product deleted');
        window.location.reload();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <h3 className="font-bold text-lg">Inventory Management</h3>
        <button 
            onClick={() => setIsCreateOpen(true)}
            className="bg-black text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2"
        >
            <Plus size={16} /> Add New
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                <tr>
                    <th className="py-4 px-4">Product</th>
                    <th className="py-4 px-4">Price</th>
                    <th className="py-4 px-4">Stock</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                </tr>
            </thead>
            <tbody>
                {products.map(product => {
                    // Считаем общий сток
                    const totalStock = product.variants?.reduce((acc: number, v: any) => acc + v.stock_quantity, 0) || 0;
                    
                    return (
                        <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-100 rounded p-1">
                                    <img src={product.image_url} className="w-full h-full object-contain mix-blend-multiply"/>
                                </div>
                                <div>
                                    <div className="font-bold text-sm text-gray-900">{product.name}</div>
                                    <div className="text-xs text-gray-500">{product.brand}</div>
                                </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-sm">${product.price}</td>
                            <td className="py-3 px-4">
                                <span className={`text-xs font-bold px-2 py-1 rounded ${totalStock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {totalStock} pairs
                                </span>
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                                <button 
                                    onClick={() => setEditingProduct(product)}
                                    className="p-2 hover:bg-gray-200 rounded text-gray-600 transition-colors"
                                    title="Edit"
                                >
                                    <Edit size={16} />
                                </button>
                                <button 
                                    onClick={() => handleDelete(product.id)}
                                    className="p-2 hover:bg-red-100 rounded text-red-500 transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
      </div>

      {/* Модалка для СОЗДАНИЯ */}
      {isCreateOpen && (
        <CreateDropModal onClose={() => setIsCreateOpen(false)} />
      )}

      {/* Модалка для РЕДАКТИРОВАНИЯ */}
      {editingProduct && (
        <CreateDropModal 
            onClose={() => setEditingProduct(null)} 
            initialData={editingProduct} 
        />
      )}
    </div>
  );
}