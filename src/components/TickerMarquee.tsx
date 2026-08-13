import React from 'react';
import { Asset } from '../types';

interface TickerMarqueeProps {
  assets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  isProDark?: boolean;
}

export const TickerMarquee: React.FC<TickerMarqueeProps> = ({
  assets,
  onSelectAsset,
  isProDark = false,
}) => {
  // Select key tickers for marquee
  const tickerItems = assets.slice(0, 10);

  return (
    <div
      className={`w-full overflow-hidden border-b text-[11px] font-mono-code select-none transition-colors ${
        isProDark
          ? 'bg-[#0b0e14] border-[#1e222d] text-[#848e9c]'
          : 'bg-[#181c21] border-[#2a2e39] text-[#a3a6af]'
      }`}
    >
      <div className="flex items-center whitespace-nowrap animate-marquee">
        {/* Render twice for continuous loop */}
        {[...tickerItems, ...tickerItems].map((item, idx) => {
          const isPositive = item.changePercent >= 0;
          return (
            <div
              key={`${item.id}-${idx}`}
              onClick={() => onSelectAsset(item)}
              className={`inline-flex items-center gap-2 px-4 py-1.5 border-r cursor-pointer transition-colors ${
                isProDark
                  ? 'border-[#1e222d] hover:bg-[#131722] hover:text-white'
                  : 'border-[#2a2e39] hover:bg-[#2a2e39] hover:text-white'
              }`}
            >
              <span className="font-bold text-white tracking-wider">{item.symbol}</span>
              <span className="text-gray-300 font-semibold">
                ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              <span
                className={`font-bold flex items-center gap-0.5 ${
                  isPositive ? 'text-[#00e676]' : 'text-[#ff3b30]'
                }`}
              >
                {isPositive ? '▲ +' : '▼ '}
                {item.changePercent.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
