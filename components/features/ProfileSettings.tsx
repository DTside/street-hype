'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X, Save, Loader2, Phone, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfileSettings({ 
    user, 
    profile, 
    onClose 
}: { 
    user: any, 
    profile: any, 
    onClose: () => void 
}) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(profile.phone || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Обновляем телефон в таблице profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ phone })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // 2. Обновляем Email (если изменился)
      if (email !== user.email) {
         const { error: authError } = await supabase.auth.updateUser({ email });
         if (authError) throw authError;
         toast.info('Check your new email to confirm changes!');
      }

      toast.success('Profile updated!');
      onClose();
      window.location.reload(); // Обновляем страницу

    } catch (error: any) {
      toast.error('Update failed', { description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="font-bold text-lg">Edit Profile</h3>
          <button onClick={onClose}><X size={20}/></button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
            <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase">Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                        type="email" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg font-medium"
                    />
                </div>
                <p className="text-[10px] text-gray-400">Confirmation required upon change.</p>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase">Phone Number</label>
                <div className="relative">
                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                        type="tel" 
                        placeholder="+380..."
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg font-medium"
                    />
                </div>
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-gray-800"
            >
                {loading ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Save Changes</>}
            </button>
        </form>
      </div>
    </div>
  );
}