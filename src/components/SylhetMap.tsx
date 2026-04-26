import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { MapPin, Users, TrendingUp } from 'lucide-react';

interface DistrictData {
  id: string;
  name: string;
  farmers: number;
  yieldRatio: number;
  color: string;
  path: string;
  labelX: number;
  labelY: number;
}

const DISTRICT_DATA: DistrictData[] = [
  {
    id: 'sunamganj',
    name: 'Sunamganj',
    farmers: 124,
    yieldRatio: 0.85,
    color: '#3b82f6', // blue
    path: 'M 50 150 L 150 50 L 250 100 L 220 200 L 120 250 Z',
    labelX: 130,
    labelY: 150
  },
  {
    id: 'sylhet',
    name: 'Sylhet',
    farmers: 245,
    yieldRatio: 0.92,
    color: '#10b981', // green
    path: 'M 250 100 L 400 50 L 480 180 L 350 250 L 220 200 Z',
    labelX: 330,
    labelY: 150
  },
  {
    id: 'habiganj',
    name: 'Habiganj',
    farmers: 98,
    yieldRatio: 0.78,
    color: '#f59e0b', // amber
    path: 'M 120 250 L 220 200 L 280 320 L 180 430 L 80 380 Z',
    labelX: 180,
    labelY: 330
  },
  {
    id: 'moulvibazar',
    name: 'Moulvibazar',
    farmers: 167,
    yieldRatio: 0.88,
    color: '#8b5cf6', // violet
    path: 'M 220 200 L 350 250 L 420 400 L 280 430 L 280 320 Z',
    labelX: 320,
    labelY: 330
  }
];

export default function SylhetMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const activeDistrict = DISTRICT_DATA.find(d => d.id === (selected || hovered));

  return (
    <div className="flex flex-col gap-6">
      <div className="relative aspect-[4/3] bg-white/5 rounded-3xl border border-white/10 overflow-hidden group/map">
        <svg 
          viewBox="0 0 500 500" 
          className="w-full h-full p-4 drop-shadow-2xl"
          preserveAspectRatio="xMidYMid meet"
        >
          {DISTRICT_DATA.map((district) => (
            <g 
              key={district.id}
              className="cursor-pointer transition-all duration-300"
              onMouseEnter={() => setHovered(district.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setSelected(district.id === selected ? null : district.id)}
            >
              <path
                d={district.path}
                fill={district.color}
                fillOpacity={selected === district.id ? 0.5 : hovered === district.id ? 0.35 : 0.2}
                stroke="white"
                strokeOpacity={selected === district.id ? 0.8 : hovered === district.id ? 0.4 : 0.15}
                strokeWidth={selected === district.id ? 3 : 1}
                className="transition-all duration-300"
              />
              <circle
                cx={district.labelX}
                cy={district.labelY}
                r={selected === district.id ? 6 : 4}
                fill={district.color}
                className="transition-all duration-300"
              />
              <text
                x={district.labelX + 12}
                y={district.labelY + 4}
                className={cn(
                  "text-[12px] font-black uppercase tracking-widest transition-all duration-300",
                  selected === district.id || hovered === district.id ? "fill-white" : "fill-white/40"
                )}
                style={{ fontSize: '10px' }}
              >
                {district.name}
              </text>
            </g>
          ))}
        </svg>

        {!activeDistrict && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-[10px] font-bold text-blue-200/40 uppercase tracking-[0.3em] animate-pulse">
              Select a District for Data
            </p>
          </div>
        )}
      </div>

      <div className={cn(
        "bg-white/10 rounded-3xl border border-white/20 p-6 transition-all duration-500",
        activeDistrict ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      )}>
        {activeDistrict && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-lg text-white">{activeDistrict.name} District</h4>
              <div 
                className="h-3 w-3 rounded-full animate-pulse" 
                style={{ backgroundColor: activeDistrict.color, boxShadow: `0 0 10px ${activeDistrict.color}` }} 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <div className="text-[10px] font-bold text-blue-200/50 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <Users size={10} /> Farmers
                </div>
                <div className="text-xl font-bold text-white">{activeDistrict.farmers}</div>
              </div>
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <div className="text-[10px] font-bold text-blue-200/50 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <TrendingUp size={10} /> Yield Performance
                </div>
                <div className="text-xl font-bold text-white">{(activeDistrict.yieldRatio * 100).toFixed(0)}%</div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-bold text-blue-300/80 uppercase tracking-tight">
              <MapPin size={10} /> Data reflects Q1 2026 reporting period
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
