import React, { useState } from 'react';
import { Asset } from '../types';

interface ProMarketHeatmapProps {
  allAssets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  isProDark?: boolean;
}

export const ProMarketHeatmap: React.FC<ProMarketHeatmapProps> = ({
  allAssets,
  onSelectAsset,
  isProDark = false,
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'stock' | 'crypto' | 'commodity' | 'index'>('all');

  const filtered = allAssets.filter(
    (a) => filterCategory === 'all' || a.category === filterCategory
  );

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            className={`font-hanken text-[22px] font-bold flex items-center gap-2 ${
              isProDark ? 'text-white' : 'text-[#181c21]'
            }`}
          >
            <span className="material-symbols-outlined text-[#0049db]">grid_view</span>
            Market Heatmap Terminal
          </h2>
          <p className={`text-[12px] ${isProDark ? 'text-[#848e9c]' : 'text-[#6A6D78]'}`}>
            Real-time visual market distribution & performance spectrum
          </p>
        </div>

        {/* Filter categories */}
        <div
          className={`flex p-1 rounded-lg border font-mono-code text-[12px] ${
            isProDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
          }`}
        >
          {(['all', 'stock', 'crypto', 'commodity', 'index'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded capitalize font-medium transition-colors ${
                filterCategory === cat
                  ? 'bg-[#0049db] text-white shadow-xs font-bold'
                  : isProDark
                  ? 'text-[#848e9c] hover:text-white'
                  : 'text-[#434656] hover:text-[#181c21]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {filtered.map((asset) => {
          const isPos = asset.changePercent >= 0;
          const absChange = Math.abs(asset.changePercent);

          // Calculate color intensity
          let bgClass = '';
          if (isPos) {
            if (absChange >= 2) bgClass = 'bg-[#00897b] hover:bg-[#00897b]/90 text-white';
            else if (absChange >= 0.8) bgClass = 'bg-[#26a69a] hover:bg-[#26a69a]/90 text-white';
            else bgClass = 'bg-[#4db6ac]/30 text-[#004d40] border border-[#26a69a]';
          } else {
            if (absChange >= 2) bgClass = 'bg-[#d32f2f] hover:bg-[#d32f2f]/90 text-white';
            else if (absChange >= 0.8) bgClass = 'bg-[#ef5350] hover:bg-[#ef5350]/90 text-white';
            else bgClass = 'bg-[#ef5350]/30 text-[#880e4f] border border-[#ef5350]';
          }

          if (isProDark) {
            if (isPos) {
              if (absChange >= 2) bgClass = 'bg-[#00c853] text-black font-bold';
              else if (absChange >= 0.8) bgClass = 'bg-[#00e676]/30 text-[#00e676] border border-[#00e676]';
              else bgClass = 'bg-[#00e676]/15 text-[#00e676] border border-[#00e676]/40';
            } else {
              if (absChange >= 2) bgClass = 'bg-[#d50000] text-white font-bold';
              else if (absChange >= 0.8) bgClass = 'bg-[#ff1744]/30 text-[#ff1744] border border-[#ff1744]';
              else bgClass = 'bg-[#ff1744]/15 text-[#ff1744] border border-[#ff1744]/40';
            }
          }

          return (
            <div
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`p-4 rounded-xl cursor-pointer transition-all transform hover:-translate-y-0.5 flex flex-col justify-between min-h-[110px] shadow-xs ${bgClass}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-code font-bold text-[14px] tracking-wide">
                  {asset.symbol}
                </span>
                <span className="text-[10px] uppercase font-mono-code opacity-80">
                  {asset.category}
                </span>
              </div>

              <div>
                <div className="text-[11px] font-inter opacity-90 truncate">{asset.name}</div>
                <div className="font-mono-code text-[15px] font-bold mt-1">
                  ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="font-mono-code text-[12px] font-semibold mt-0.5">
                  {isPos ? '+' : ''}
                  {asset.changePercent.toFixed(2)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
