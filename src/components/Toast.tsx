import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const Toast: React.FC = () => {
  const { toastMessage, clearToast } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 fade-in duration-200">
      <div className="bg-[#2D2A26] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#44403C] max-w-sm">
        <CheckCircle2 className="w-5 h-5 text-[#22C55E] flex-shrink-0" />
        <p className="text-xs font-medium leading-snug flex-1">{toastMessage}</p>
        <button
          onClick={clearToast}
          className="p-1 text-[#A8A29E] hover:text-white rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
