'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import clsx from 'clsx';

export default function AuthPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false); // Переключатель Вход/Регистрация
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isRegister) {
        // РЕГИСТРАЦИЯ
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        // Благодаря нашему Триггеру в SQL, профиль и бонусы создадутся сами!
        alert('Welcome to the Club! Account created.');
      } else {
        // ВХОД
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
      
      // Если все ок — летим на главную
      router.push('/');
      router.refresh(); // Обновляем данные на странице
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* Заголовок */}
        <div className="bg-black p-8 text-white text-center">
          <h1 className="text-3xl font-black italic tracking-tighter mb-2">
            STREET <span className="text-blue-500">HYPE</span>
          </h1>
          <p className="text-gray-400 text-sm">
            {isRegister ? 'Join the movement.' : 'Welcome back, Hypebeast.'}
          </p>
        </div>

        {/* Форма */}
        <div className="p-8">
          <form onSubmit={handleAuth} className="space-y-4">
            
            {/* Email */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all font-medium"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {/* Пароль */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-gray-500">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Ошибка */}
            {error && (
              <div className="text-red-500 text-xs font-bold bg-red-50 p-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Кнопка */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>
                  {isRegister ? 'Create Account' : 'Sign In'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Переключатель */}
          <div className="mt-6 text-center">
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm text-gray-500 font-medium hover:text-black transition-colors underline decoration-gray-300 underline-offset-4"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Join Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}