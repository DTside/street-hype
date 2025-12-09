'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import CreateDropModal from './CreateDropModal';

export default function AdminHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black italic tracking-tighter">
            ADMIN <span className="text-blue-600">DASHBOARD</span>
        </h1>
        <button 
            onClick={() => setIsOpen(true)}
            className="bg-black text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform shadow-lg shadow-black/20"
        >
            <Plus size={20} /> New Drop
        </button>
      </div>

      {isOpen && <CreateDropModal onClose={() => setIsOpen(false)} />}
    </>
  );
}