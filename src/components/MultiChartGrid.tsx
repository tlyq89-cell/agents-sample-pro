import React from 'react';
import { Asset } from '../types';

interface MultiChartGridProps {
  assets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  isProDark?: boolean;
}

export const MultiChartGrid: React.FC<MultiChartGridProps> = ({
  assets,
  onSelectAsset,
  isProDark = false,
}) => {
  const gridItems = assets.slice(0, 4);

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2
            className={`font-hanken text-[22px] font-bold flex items-center gap-2 ${
              isProDark ? 'text-white' : 'text-[#181c21]'
            }`}
          >
            <span className="material-symbols-outlined text-[#0049db]">monitoring</span>
            Multi-Asset Workstation Grid
          </h2>
          <p className={`text-[12px] ${isProDark ? 'text-[#848e9c]' : 'text-[#6A6D78]'}`}>
            Synchronized multi-screen real-time charting canvas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {gridItems.map((asset) => {
          const isPos = asset.changePercent >= 0;
          const chartPoints = asset.chartData || [100, 102, 101, 105];
          const maxVal = Math.max(...chartPoints);
          const minVal = Math.min(...chartPoints);
          const range = maxVal - minVal || 1;

          const svgPoints = chartPoints
            .map((val, idx) => {
              const x = (idx / (chartPoints.length - 1)) * 300;
              const y = 80 - ((val - minVal) / range) * 60 - 10;
              return `${x},${y}`;
            })
            .join(' ');

          return (
            <div
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all hover:border-[#0049db] shadow-xs flex flex-col justify-between ${
                isProDark
                  ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
                  : 'bg-white border-[#E0E3EB] text-[#181c21]'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 border-[#E0E3EB]/40">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code font-bold text-[16px]">{asset.symbol}</span>
                  <span
                    className={`text-[10px] font-mono-code px-2 py-0.5 rounded uppercase ${
                      isProDark ? 'bg-[#2a2e39] text-[#848e9c]' : 'bg-[#f1f4fb] text-[#434656]'
                    }`}
                  >
                    {asset.category}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-mono-code font-bold text-[16px]">
                    ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div
                    className={`font-mono-code text-[11px] font-semibold ${
                      isPos ? 'text-[#00e676]' : 'text-[#ff3b30]'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {asset.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>

              {/* Chart SVG */}
              <div className="h-32 w-full my-4">
                <svg className="w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id={`grad-${asset.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isPos ? '#00e676' : '#ff3b30'}
                        stopOpacity="0.25"
                      />
                      <stop
                        offset="100%"
                        stopColor={isPos ? '#00e676' : '#ff3b30'}
                        stopOpacity="0.0"
                      />
                    </linearGradient>
                  </defs>
                  <polygon points={`0,80 ${svgPoints} 300,80`} fill={`url(#grad-${asset.id})`} />
                  <polyline
                    fill="none"
                    stroke={isPos ? '#00e676' : '#ff3b30'}
                    strokeWidth="2"
                    points={svgPoints}
                  />
                </svg>
              </div>

              <div
                className={`flex items-center justify-between text-[11px] font-mono-code pt-2 border-t ${
                  isProDark
                    ? 'border-[#2a2e39] text-[#848e9c]'
                    : 'border-[#E0E3EB] text-[#6A6D78]'
                }`}
              >
                <span>Vol: {asset.volume || '2.4M'}</span>
                <span className="text-[#0049db] font-bold hover:underline">
                  Open Interactive Pro Terminal →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
