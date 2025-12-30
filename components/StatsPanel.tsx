import React, { useState } from 'react';
import { CharacterStats } from '../types';
import { Heart, Activity, Coffee, Battery, Frown, Smile, ChevronUp, ChevronDown, BarChart2 } from 'lucide-react';

interface Props {
  stats: CharacterStats;
}

const StatBar = ({ value, icon: Icon, color, label }: { value: number, icon: any, color: string, label: string }) => (
  <div className="flex items-center gap-3 mb-3 last:mb-0">
    <div className={`p-1.5 rounded-full bg-white/10 text-white/90 shadow-sm border border-white/20`}>
      <Icon size={14} />
    </div>
    <div className="flex-1">
      <div className="flex justify-between text-sm font-semibold tracking-wide text-white/80 mb-1">
        <span className="uppercase font-display text-xs">{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div className="h-1.5 bg-slate-700/50 rounded-full overflow-hidden backdrop-blur-sm">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ${color} shadow-[0_0_10px_rgba(255,255,255,0.3)]`} 
          style={{ width: `${Math.max(5, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  </div>
);

export const StatsPanel: React.FC<Props> = ({ stats }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className={`glass-panel rounded-xl w-full max-w-[280px] animate-fade-in transition-all duration-300 ${isOpen ? 'p-5' : 'p-3'}`}>
      <div className="flex justify-between items-center cursor-pointer select-none" onClick={() => setIsOpen(!isOpen)}>
         <div className="flex items-center gap-2 text-white/90">
            <BarChart2 size={18} className="text-amber-200" />
            <span className="font-display font-bold tracking-widest uppercase text-sm">Vitality</span>
         </div>
         <button className="text-white/50 hover:text-white transition-colors">
            {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
         </button>
      </div>
      
      {isOpen && (
        <div className="mt-5 space-y-2 animate-slide-down">
          <StatBar value={stats.affection} icon={Heart} color="bg-rose-400" label="Affection" />
          <StatBar value={stats.mood} icon={stats.mood > 50 ? Smile : Frown} color="bg-amber-300" label="Mood" />
          <StatBar value={stats.hunger} icon={Coffee} color="bg-emerald-400" label="Satiety" />
          <StatBar value={stats.health} icon={Activity} color="bg-blue-400" label="Health" />
          <StatBar value={stats.energy} icon={Battery} color="bg-violet-400" label="Energy" />
        </div>
      )}
    </div>
  );
};