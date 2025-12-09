'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { X, Plus, Loader2, UploadCloud, Image as ImageIcon, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const SIZES = [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13];

interface Props {
    onClose: () => void;
    initialData?: any;
}

export default function CreateDropModal({ onClose, initialData }: Props) {
  const isEditMode = !!initialData;
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  // Текстовые поля
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  
  // --- РАБОТА С КАРТИНКАМИ ---
  // 1. Главное фото
  const [currentMainUrl, setCurrentMainUrl] = useState(''); // Ссылка на текущее фото (из БД)
  const [newMainFile, setNewMainFile] = useState<File | null>(null); // Файл, если грузим новое
  
  // 2. Галерея
  const [existingGallery, setExistingGallery] = useState<string[]>([]); // Ссылки, которые уже были
  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]); // Новые файлы для добавления
  
  // Сток
  const [stock, setStock] = useState<Record<string, number>>({});

  // ИНИЦИАЛИЗАЦИЯ ДАННЫХ
  useEffect(() => {
    if (initialData) {
        setName(initialData.name);
        setBrand(initialData.brand);
        setPrice(initialData.price);
        setDescription(initialData.description || '');
        
        // Устанавливаем текущие картинки
        setCurrentMainUrl(initialData.image_url);
        setExistingGallery(initialData.gallery_urls || []);
        
        // Заполняем сток
        const stockMap: any = {};
        initialData.variants?.forEach((v: any) => {
            stockMap[v.size_us] = v.stock_quantity;
        });
        setStock(stockMap);
    }
  }, [initialData]);

  // Хелпер: Загрузка файла в Supabase
  const uploadImage = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const { error } = await supabase.storage.from('products').upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage.from('products').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Проверка: Должно быть либо старое фото, либо новое
    if (!currentMainUrl && !newMainFile) {
        toast.error('Main image is required');
        return;
    }

    setLoading(true);

    try {
      // 1. Обработка ГЛАВНОГО фото
      let finalMainUrl = currentMainUrl;
      if (newMainFile) {
        setLoadingText('Uploading new cover...');
        finalMainUrl = await uploadImage(newMainFile);
      }

      // 2. Обработка ГАЛЕРЕИ
      // Берем те, что не удалили + загружаем новые
      let finalGalleryUrls = [...existingGallery];
      
      if (newGalleryFiles.length > 0) {
        setLoadingText(`Uploading ${newGalleryFiles.length} new photos...`);
        const uploadedUrls = await Promise.all(newGalleryFiles.map(uploadImage));
        finalGalleryUrls = [...finalGalleryUrls, ...uploadedUrls];
      }

      // Если галерея пустая, но есть главное фото — дублируем его в галерею (заглушка)
      if (finalGalleryUrls.length === 0) {
        finalGalleryUrls = [finalMainUrl, finalMainUrl];
      }

      // 3. Сохранение в БД
      setLoadingText('Saving product data...');
      let productId = initialData?.id;

      const productData = {
          name, 
          brand, 
          price: Number(price), 
          description, 
          image_url: finalMainUrl,
          gallery_urls: finalGalleryUrls
      };

      if (isEditMode) {
         // UPDATE
         const { error } = await supabase
            .from('products')
            .update(productData)
            .eq('id', productId);
         if (error) throw error;
      } else {
         // INSERT
         const { data, error } = await supabase
            .from('products')
            .insert(productData)
            .select()
            .single();
         if (error) throw error;
         productId = data.id;
      }

      // 4. Обновление Размеров (Variants)
      setLoadingText('Updating inventory...');
      for (const size of SIZES) {
         const quantity = stock[size] || 0;
         const { data: existing } = await supabase
            .from('variants')
            .select('id')
            .eq('product_id', productId)
            .eq('size_us', size)
            .single();

         if (existing) {
             await supabase.from('variants').update({ stock_quantity: quantity }).eq('id', existing.id);
         } else if (quantity > 0) {
             await supabase.from('variants').insert({ product_id: productId, size_us: size, stock_quantity: quantity });
         }
      }

      toast.success(isEditMode ? 'Product Updated!' : 'Drop Created!');
      onClose();
      window.location.reload(); 

    } catch (error: any) {
      toast.error('Error', { description: error.message });
    } finally {
      setLoading(false);
    }
  };

  // --- Функции управления Галереей ---
  const removeExistingGalleryImage = (index: number) => {
    setExistingGallery(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewGalleryFile = (index: number) => {
    setNewGalleryFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleGalleryInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
        setNewGalleryFiles(prev => [...prev, ...Array.from(e.target.files || [])]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-black italic">
            {isEditMode ? 'EDIT' : 'NEW'} <span className="text-blue-600">DROP</span>
          </h2>
          <button onClick={onClose}><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Инпуты */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500">Brand</label>
                <input required className="w-full border p-2 rounded-lg font-bold" value={brand} onChange={e => setBrand(e.target.value)} />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500">Price ($)</label>
                <input required type="number" className="w-full border p-2 rounded-lg font-bold" value={price} onChange={e => setPrice(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1">
             <label className="text-xs font-bold uppercase text-gray-500">Model Name</label>
             <input required className="w-full border p-2 rounded-lg font-bold" value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div className="space-y-1">
             <label className="text-xs font-bold uppercase text-gray-500">Description</label>
             <textarea required rows={3} className="w-full border p-2 rounded-lg text-sm font-medium resize-none" value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <hr />

          {/* === ГЛАВНОЕ ФОТО === */}
          <div className="space-y-2">
             <label className="text-xs font-bold uppercase text-gray-500">Main Cover Image</label>
             
             {/* Если есть старое фото и мы не выбрали новое */}
             {currentMainUrl && !newMainFile && (
                <div className="relative w-32 h-32 bg-gray-50 rounded-xl border overflow-hidden group">
                    <img src={currentMainUrl} className="w-full h-full object-contain mix-blend-multiply" />
                    <button 
                        type="button"
                        onClick={() => setCurrentMainUrl('')} // Удаляем ссылку
                        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                    >
                        <Trash2 />
                    </button>
                </div>
             )}

             {/* Если нет фото (или удалили), показываем инпут */}
             {(!currentMainUrl || newMainFile) && (
                 <div className="relative border-2 border-dashed border-gray-300 rounded-xl hover:bg-gray-50 transition-colors h-32 flex flex-col items-center justify-center text-gray-400 cursor-pointer">
                    <input 
                        type="file" accept="image/*"
                        onChange={(e) => setNewMainFile(e.target.files?.[0] || null)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    {newMainFile ? (
                         <div className="text-green-600 font-bold text-xs text-center px-2">
                             New file selected: <br/> {newMainFile.name}
                         </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            <UploadCloud size={24} />
                            <span className="text-xs font-bold mt-1">Upload Main</span>
                        </div>
                    )}
                 </div>
             )}
          </div>

          {/* === ГАЛЕРЕЯ === */}
          <div className="space-y-2">
             <label className="text-xs font-bold uppercase text-gray-500">Gallery / Slider</label>
             
             <div className="grid grid-cols-4 gap-3">
                 {/* 1. Сначала показываем СУЩЕСТВУЮЩИЕ фото из БД */}
                 {existingGallery.map((url, idx) => (
                     <div key={idx} className="relative aspect-square bg-gray-50 rounded-lg border overflow-hidden group">
                         <img src={url} className="w-full h-full object-contain mix-blend-multiply" />
                         <button 
                            type="button"
                            onClick={() => removeExistingGalleryImage(idx)}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                         >
                            <X size={12} />
                         </button>
                     </div>
                 ))}

                 {/* 2. Показываем НОВЫЕ выбранные файлы */}
                 {newGalleryFiles.map((file, idx) => (
                     <div key={`new-${idx}`} className="relative aspect-square bg-blue-50 rounded-lg border border-blue-200 overflow-hidden group flex items-center justify-center">
                         <span className="text-[10px] text-blue-600 font-bold text-center p-1 break-all">{file.name}</span>
                         <button 
                            type="button"
                            onClick={() => removeNewGalleryFile(idx)}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                         >
                            <X size={12} />
                         </button>
                     </div>
                 ))}

                 {/* 3. Кнопка ДОБАВИТЬ (+ Input) */}
                 <div className="relative aspect-square border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-400 cursor-pointer">
                    <input 
                        type="file" accept="image/*" multiple
                        onChange={handleGalleryInput}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Plus size={24} />
                 </div>
             </div>
          </div>

          <hr />

          <div>
            <label className="text-xs font-bold uppercase text-gray-500 block mb-3">Stock Inventory</label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {SIZES.map(size => (
                    <div key={size} className="flex flex-col items-center bg-gray-50 p-2 rounded-lg border border-gray-100">
                        <span className="text-xs font-bold text-gray-400 mb-1">{size}</span>
                        <input 
                            type="number" min="0" placeholder="0"
                            className="w-full text-center font-bold bg-white border rounded focus:ring-1 focus:ring-black outline-none"
                            value={stock[size] || ''}
                            onChange={(e) => setStock(prev => ({ ...prev, [size]: Number(e.target.value) }))}
                        />
                    </div>
                ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-colors flex justify-center items-center gap-2">
            {loading ? <><Loader2 className="animate-spin" /> {loadingText}</> : <><Save size={20} /> {isEditMode ? 'Save Changes' : 'Launch Drop'}</>}
          </button>
        </form>
      </div>
    </div>
  );
}