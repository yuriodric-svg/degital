import React, { useState } from 'react';
import { Utensils, MessageSquare, BookHeart, Stethoscope, X } from 'lucide-react';
import { FOOD_ITEMS } from '../constants';
import { FoodItem } from '../types';

interface Props {
  onFeed: (food: FoodItem) => void;
  onChatToggle: () => void;
  onDiaryToggle: () => void;
  onHeal: () => void;
  disabled: boolean;
}

export const ActionMenu: React.FC<Props> = ({ onFeed, onChatToggle, onDiaryToggle, onHeal, disabled }) => {
  const [showFood, setShowFood] = useState(false);

  return (
    <div className="flex flex-col gap-4 items-center font-display">
      {/* Food Drawer */}
      {showFood && (
        <div className="glass-panel p-4 rounded-xl flex gap-3 overflow-x-auto max-w-[90vw] mb-4 absolute bottom-24 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
          <button onClick={() => setShowFood(false)} className="p-2 hover:bg-white/10 rounded-full text-white/60">
             <X size={20} />
          </button>
          {FOOD_ITEMS.map((food) => (
            <button
              key={food.id}
              onClick={() => {
                onFeed(food);
                setShowFood(false);
              }}
              disabled={disabled}
              className="flex flex-col items-center justify-center p-3 min-w-[80px] hover:bg-white/10 rounded-lg transition-all hover:-translate-y-1"
            >
              <span className="text-3xl mb-2 drop-shadow-md">{food.icon}</span>
              <span className="text-xs font-semibold text-white/90 uppercase tracking-wide">{food.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Bar */}
      <div className="glass-panel px-8 py-3 rounded-full flex items-center gap-8 shadow-2xl border border-white/20 bg-slate-900/40 backdrop-blur-xl">
        <button 
          onClick={() => setShowFood(!showFood)} 
          disabled={disabled}
          className="flex flex-col items-center gap-1 group transition-all"
        >
          <div className="p-3 bg-emerald-500/10 rounded-full border border-emerald-500/20 group-hover:bg-emerald-500/30 transition-colors text-emerald-200">
            <Utensils size={22} />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-white/70 group-hover:text-white">Dine</span>
        </button>

        <button 
          onClick={onChatToggle}
          disabled={disabled}
          className="flex flex-col items-center gap-1 group transition-all"
        >
          <div className="p-3 bg-amber-500/10 rounded-full border border-amber-500/20 group-hover:bg-amber-500/30 transition-colors text-amber-200">
            <MessageSquare size={22} />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-white/70 group-hover:text-white">Talk</span>
        </button>
        
        <button 
          onClick={onHeal}
          disabled={disabled}
          className="flex flex-col items-center gap-1 group transition-all"
        >
          <div className="p-3 bg-blue-500/10 rounded-full border border-blue-500/20 group-hover:bg-blue-500/30 transition-colors text-blue-200">
            <Stethoscope size={22} />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-white/70 group-hover:text-white">Care</span>
        </button>

        <button 
          onClick={onDiaryToggle}
          disabled={disabled}
          className="flex flex-col items-center gap-1 group transition-all"
        >
          <div className="p-3 bg-rose-500/10 rounded-full border border-rose-500/20 group-hover:bg-rose-500/30 transition-colors text-rose-200">
            <BookHeart size={22} />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-white/70 group-hover:text-white">Memory</span>
        </button>
      </div>
    </div>
  );
};