import React, { useState, useEffect } from 'react';
import { Asset, AIAnalysis } from '../types';
import { generateOrderBook, generateRecentTrades } from '../data/marketData';

interface AssetDetailModalProps {
  asset: Asset | null;
  onClose: () => void;
  isWatchlisted: boolean;
  onToggleWatchlist: (assetId: string) => void;
  isProDark?: boolean;
}

export const AssetDetailModal: React.FC<AssetDetailModalProps> = ({
  asset,
  onClose,
  isWatchlisted,
  onToggleWatchlist,
  isProDark = false,
}) => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y' | 'ALL'>('1D');
  const [chartType, setChartType] = useState<'line' | 'candles'>('candles');
  const [showIndicators, setShowIndicators] = useState({ ma: true, vol: true, rsi: false });
  const [activeTab, setActiveTab] = useState<'chart' | 'orderbook' | 'trades'>('chart');

  const [simShares, setSimShares] = useState<number>(10);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (asset) {
      fetchAiAnalysis(asset);
    } else {
      setAiAnalysis(null);
    }
  }, [asset?.id]);

  const fetchAiAnalysis = async (currentAsset: Asset) => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: currentAsset.symbol,
          name: currentAsset.name,
          category: currentAsset.category,
          price: currentAsset.price,
          changePercent: currentAsset.changePercent,
        }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      setAiAnalysis(data);
    } catch (err: unknown) {
      console.error('Failed to fetch AI analysis:', err);
      setAiError('Temporary AI connection issue. Showing default metrics.');
    } finally {
      setLoadingAi(false);
    }
  };

  const exportData = () => {
    if (!asset) return;
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(asset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${asset.symbol}_FINCORE_Report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  if (!asset) return null;

  const isPositive = asset.changePercent >= 0;
  const orderBook = generateOrderBook(asset.price);
  const recentTrades = generateRecentTrades(asset.price);

  // Line chart calculation
  const baseChart = asset.chartData || [100, 102, 101, 104, 103, 106];
  const chartPoints = baseChart.map((val, idx) => {
    const mult =
      timeframe === '1W'
        ? 1.02
        : timeframe === '1M'
        ? 1.05
        : timeframe === '1Y'
        ? 1.15
        : timeframe === 'ALL'
        ? 1.3
        : 1;
    return val * (1 + (idx % 2 === 0 ? 0.005 : -0.003) * mult);
  });

  const maxVal = Math.max(...chartPoints);
  const minVal = Math.min(...chartPoints);
  const range = maxVal - minVal || 1;

  const svgPoints = chartPoints
    .map((val, idx) => {
      const x = (idx / (chartPoints.length - 1)) * 300;
      const y = 90 - ((val - minVal) / range) * 70 - 10;
      return `${x},${y}`;
    })
    .join(' ');

  const candlesticks = asset.candlesticks || [];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className={`border rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-6 animate-in fade-in duration-200 ${
          isProDark
            ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#181c21]'
        }`}
      >
        {/* Header Bar */}
        <div
          className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
            isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0049db] text-white flex items-center justify-center font-mono-code font-bold text-[14px] shadow-sm">
              {asset.badgeText || asset.symbol.substring(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-mono-code text-[20px] font-bold tracking-tight">
                  {asset.symbol}
                </h2>
                <span
                  className={`text-[10px] font-mono-code px-2 py-0.5 rounded uppercase font-semibold ${
                    isProDark ? 'bg-[#2a2e39] text-[#848e9c]' : 'bg-[#dfe2f2] text-[#434656]'
                  }`}
                >
                  {asset.category}
                </span>
                <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-[#00e676]/20 text-[#00e676] font-bold">
                  PRO WORKSTATION
                </span>
              </div>
              <p className={`text-[12px] font-inter ${isProDark ? 'text-[#848e9c]' : 'text-[#6A6D78]'}`}>
                {asset.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportData}
              title="Export Report JSON"
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-mono-code border transition-colors ${
                isProDark
                  ? 'bg-[#1e222d] border-[#2a2e39] text-gray-300 hover:bg-[#2a2e39]'
                  : 'bg-white text-[#434656] border-[#E0E3EB] hover:bg-[#f1f4fb]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span>Export</span>
            </button>

            <button
              onClick={() => onToggleWatchlist(asset.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-mono-code border transition-colors ${
                isWatchlisted
                  ? 'bg-amber-500/20 text-amber-500 border-amber-500/40 font-bold'
                  : isProDark
                  ? 'bg-[#1e222d] border-[#2a2e39] text-gray-300 hover:bg-[#2a2e39]'
                  : 'bg-white text-[#434656] border-[#E0E3EB] hover:bg-[#f1f4fb]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {isWatchlisted ? 'star' : 'star_outline'}
              </span>
              <span>{isWatchlisted ? 'Watchlisted' : 'Add Watchlist'}</span>
            </button>

            <button
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors ${
                isProDark
                  ? 'text-[#848e9c] hover:text-white hover:bg-[#2a2e39]'
                  : 'text-[#6A6D78] hover:text-[#181c21] hover:bg-gray-200'
              }`}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {/* Price & Primary Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E0E3EB]/40">
            <div>
              <div className="font-mono-code text-[34px] font-bold tracking-tight">
                {asset.category === 'crypto' || asset.category === 'stock' ? '$' : ''}
                {asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                {asset.unit ? ` ${asset.unit}` : ''}
              </div>
              <div
                className={`font-mono-code text-[14px] font-semibold flex items-center gap-1.5 ${
                  isPositive ? 'text-[#00e676]' : 'text-[#ff3b30]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isPositive ? 'trending_up' : 'trending_down'}
                </span>
                <span>
                  {isPositive ? '+' : ''}
                  {asset.changePercent.toFixed(2)}%
                </span>
                {asset.changeAmount !== undefined && (
                  <span>
                    ({isPositive ? '+' : ''}
                    {asset.changeAmount.toFixed(2)})
                  </span>
                )}
                <span
                  className={`text-[11px] ml-2 font-normal ${
                    isProDark ? 'text-[#848e9c]' : 'text-[#6A6D78]'
                  }`}
                >
                  LIVE FEED
                </span>
              </div>
            </div>

            {/* View Mode Tabs (Chart, Order Book, Trades) */}
            <div
              className={`flex p-1 rounded-lg border font-mono-code text-[12px] ${
                isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              {(['chart', 'orderbook', 'trades'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded uppercase font-bold transition-colors ${
                    activeTab === tab
                      ? 'bg-[#0049db] text-white shadow-xs'
                      : isProDark
                      ? 'text-[#848e9c] hover:text-white'
                      : 'text-[#434656] hover:text-[#181c21]'
                  }`}
                >
                  {tab === 'chart'
                    ? 'Pro Chart'
                    : tab === 'orderbook'
                    ? 'Level 2 Depth'
                    : 'Time & Sales'}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'chart' && (
            <div className="space-y-4">
              {/* Chart Controls Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] font-mono-code">
                {/* Timeframes */}
                <div
                  className={`flex p-1 rounded-lg border ${
                    isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
                  }`}
                >
                  {(['1D', '1W', '1M', '1Y', 'ALL'] as const).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-2.5 py-1 rounded font-medium transition-colors ${
                        timeframe === tf
                          ? 'bg-[#0049db] text-white font-bold'
                          : isProDark
                          ? 'text-[#848e9c] hover:text-white'
                          : 'text-[#434656] hover:text-[#181c21]'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                {/* Candlestick vs Line Toggle & Indicators */}
                <div className="flex items-center gap-3">
                  <div
                    className={`flex p-1 rounded-lg border ${
                      isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
                    }`}
                  >
                    <button
                      onClick={() => setChartType('candles')}
                      className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 ${
                        chartType === 'candles'
                          ? 'bg-[#0049db] text-white'
                          : isProDark
                          ? 'text-[#848e9c]'
                          : 'text-[#434656]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">candlestick_chart</span>
                      Candles
                    </button>
                    <button
                      onClick={() => setChartType('line')}
                      className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 ${
                        chartType === 'line'
                          ? 'bg-[#0049db] text-white'
                          : isProDark
                          ? 'text-[#848e9c]'
                          : 'text-[#434656]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">show_chart</span>
                      Line
                    </button>
                  </div>

                  {/* Indicator Toggles */}
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      onClick={() => setShowIndicators((p) => ({ ...p, ma: !p.ma }))}
                      className={`px-2 py-1 rounded border font-bold transition-colors ${
                        showIndicators.ma
                          ? 'bg-amber-500/20 text-amber-500 border-amber-500/40'
                          : 'opacity-50 border-gray-500'
                      }`}
                    >
                      MA20
                    </button>
                    <button
                      onClick={() => setShowIndicators((p) => ({ ...p, vol: !p.vol }))}
                      className={`px-2 py-1 rounded border font-bold transition-colors ${
                        showIndicators.vol
                          ? 'bg-cyan-500/20 text-cyan-500 border-cyan-500/40'
                          : 'opacity-50 border-gray-500'
                      }`}
                    >
                      VOL
                    </button>
                    <button
                      onClick={() => setShowIndicators((p) => ({ ...p, rsi: !p.rsi }))}
                      className={`px-2 py-1 rounded border font-bold transition-colors ${
                        showIndicators.rsi
                          ? 'bg-purple-500/20 text-purple-400 border-purple-500/40'
                          : 'opacity-50 border-gray-500'
                      }`}
                    >
                      RSI
                    </button>
                  </div>
                </div>
              </div>

              {/* Chart Canvas Box */}
              <div
                className={`p-4 rounded-xl border relative overflow-hidden ${
                  isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f7f9ff] border-[#E0E3EB]'
                }`}
              >
                <div className="flex justify-between text-[11px] font-mono-code mb-2 opacity-70">
                  <span>O: {asset.openPrice || minVal.toFixed(2)}</span>
                  <span>H: {asset.dayHigh || maxVal.toFixed(2)}</span>
                  <span>L: {asset.dayLow || minVal.toFixed(2)}</span>
                  <span>C: {asset.price.toFixed(2)}</span>
                </div>

                <div className="h-56 w-full relative">
                  {chartType === 'line' ? (
                    <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="proChartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor={isPositive ? '#00e676' : '#ff3b30'}
                            stopOpacity="0.3"
                          />
                          <stop
                            offset="100%"
                            stopColor={isPositive ? '#00e676' : '#ff3b30'}
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>
                      <polygon points={`0,100 ${svgPoints} 300,100`} fill="url(#proChartGrad)" />
                      <polyline
                        fill="none"
                        stroke={isPositive ? '#00e676' : '#ff3b30'}
                        strokeWidth="2.5"
                        points={svgPoints}
                      />
                      {showIndicators.ma && (
                        <polyline
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                          points={svgPoints}
                        />
                      )}
                    </svg>
                  ) : (
                    /* Professional Candlestick SVG */
                    <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                      {candlesticks.map((candle, idx) => {
                        const x = (idx / (candlesticks.length - 1)) * 280 + 10;
                        const candleIsGreen = candle.close >= candle.open;
                        const color = candleIsGreen ? '#00e676' : '#ff3b30';

                        const cMax = Math.max(...candlesticks.map((c) => c.high));
                        const cMin = Math.min(...candlesticks.map((c) => c.low));
                        const cRange = cMax - cMin || 1;

                        const highY = 90 - ((candle.high - cMin) / cRange) * 80;
                        const lowY = 90 - ((candle.low - cMin) / cRange) * 80;
                        const openY = 90 - ((candle.open - cMin) / cRange) * 80;
                        const closeY = 90 - ((candle.close - cMin) / cRange) * 80;

                        const bodyTop = Math.min(openY, closeY);
                        const bodyHeight = Math.max(2, Math.abs(openY - closeY));

                        return (
                          <g key={idx}>
                            {/* Wick */}
                            <line
                              x1={x}
                              y1={highY}
                              x2={x}
                              y2={lowY}
                              stroke={color}
                              strokeWidth="1"
                            />
                            {/* Body */}
                            <rect
                              x={x - 4}
                              y={bodyTop}
                              width="8"
                              height={bodyHeight}
                              fill={color}
                              rx="1"
                            />
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>

                {/* Volume Sub-Bar if enabled */}
                {showIndicators.vol && (
                  <div className="h-10 w-full mt-2 border-t border-[#2a2e39]/30 pt-1 flex items-end justify-between gap-1">
                    {candlesticks.map((c, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-t ${
                          c.close >= c.open ? 'bg-[#00e676]/40' : 'bg-[#ff3b30]/40'
                        }`}
                        style={{ height: `${(c.volume / 90000) * 100}%` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Level 2 Order Book View */}
          {activeTab === 'orderbook' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono-code text-[12px]">
              {/* Bids */}
              <div
                className={`p-4 rounded-xl border ${
                  isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
                }`}
              >
                <div className="text-[#00e676] font-bold uppercase mb-2 text-[11px] flex justify-between">
                  <span>BID (BUY ORDERS)</span>
                  <span>SIZE / TOTAL</span>
                </div>
                <div className="space-y-1.5">
                  {orderBook.bids.map((b, idx) => (
                    <div key={idx} className="flex justify-between items-center relative py-1 px-2 rounded">
                      <div
                        className="absolute inset-y-0 right-0 bg-[#00e676]/10 rounded"
                        style={{ width: `${(b.total / 5000) * 100}%` }}
                      />
                      <span className="text-[#00e676] font-bold relative z-10">${b.price.toFixed(2)}</span>
                      <span className="relative z-10">{b.size} ({b.total})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asks */}
              <div
                className={`p-4 rounded-xl border ${
                  isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
                }`}
              >
                <div className="text-[#ff3b30] font-bold uppercase mb-2 text-[11px] flex justify-between">
                  <span>ASK (SELL ORDERS)</span>
                  <span>SIZE / TOTAL</span>
                </div>
                <div className="space-y-1.5">
                  {orderBook.asks.map((a, idx) => (
                    <div key={idx} className="flex justify-between items-center relative py-1 px-2 rounded">
                      <div
                        className="absolute inset-y-0 right-0 bg-[#ff3b30]/10 rounded"
                        style={{ width: `${(a.total / 5000) * 100}%` }}
                      />
                      <span className="text-[#ff3b30] font-bold relative z-10">${a.price.toFixed(2)}</span>
                      <span className="relative z-10">{a.size} ({a.total})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Time & Sales Stream View */}
          {activeTab === 'trades' && (
            <div
              className={`p-4 rounded-xl border font-mono-code text-[12px] space-y-2 ${
                isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              <div className="flex justify-between text-[11px] text-gray-400 border-b pb-2 border-[#2a2e39]/40 font-bold uppercase">
                <span>Timestamp</span>
                <span>Side</span>
                <span>Price</span>
                <span>Quantity</span>
              </div>
              {recentTrades.map((t) => (
                <div
                  key={t.id}
                  className="flex justify-between py-1.5 border-b border-[#2a2e39]/20 last:border-none"
                >
                  <span className="text-gray-400">{t.time}</span>
                  <span
                    className={`font-bold uppercase ${
                      t.side === 'buy' ? 'text-[#00e676]' : 'text-[#ff3b30]'
                    }`}
                  >
                    {t.side}
                  </span>
                  <span className="font-bold">${t.price.toFixed(2)}</span>
                  <span>{t.size} shares</span>
                </div>
              ))}
            </div>
          )}

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[12px] font-mono-code">
            <div
              className={`p-3 rounded-lg border ${
                isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              <div className="text-[10px] uppercase opacity-70">Open Price</div>
              <div className="font-bold text-[14px]">
                {asset.openPrice ? `$${asset.openPrice.toFixed(2)}` : '-'}
              </div>
            </div>
            <div
              className={`p-3 rounded-lg border ${
                isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              <div className="text-[10px] uppercase opacity-70">24H Volume</div>
              <div className="font-bold text-[14px]">{asset.volume || '-'}</div>
            </div>
            <div
              className={`p-3 rounded-lg border ${
                isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              <div className="text-[10px] uppercase opacity-70">Market Cap</div>
              <div className="font-bold text-[14px]">{asset.marketCap || '-'}</div>
            </div>
            <div
              className={`p-3 rounded-lg border ${
                isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              <div className="text-[10px] uppercase opacity-70">52W Range</div>
              <div className="font-bold text-[13px]">
                {asset.low52 ? `$${asset.low52} - $${asset.high52}` : '-'}
              </div>
            </div>
          </div>

          {/* Gemini AI Market Insight Block */}
          <div
            className={`p-5 rounded-xl border space-y-3 ${
              isProDark
                ? 'bg-[#182238] border-[#0049db]/40 text-[#d1d4dc]'
                : 'bg-gradient-to-r from-[#f1f4fb] to-[#dce1ff]/30 border-[#0049db]/20 text-[#181c21]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#0049db]">auto_awesome</span>
                <span className="font-hanken font-bold text-[15px]">
                  FINCORE AI Institutional Intelligence
                </span>
              </div>
              <button
                onClick={() => fetchAiAnalysis(asset)}
                disabled={loadingAi}
                className="text-[11px] font-mono-code text-[#0049db] hover:underline flex items-center gap-1 font-bold"
              >
                <span className={`material-symbols-outlined text-[14px] ${loadingAi ? 'animate-spin' : ''}`}>
                  refresh
                </span>
                Re-Analyze
              </button>
            </div>

            {loadingAi ? (
              <div className="py-6 flex items-center justify-center gap-3 text-[13px] text-[#0049db] font-mono-code">
                <span className="material-symbols-outlined animate-spin text-[20px]">
                  progress_activity
                </span>
                Evaluating market orderbook and sentiment vectors...
              </div>
            ) : aiAnalysis ? (
              <div className="space-y-3 text-[13px]">
                <p className="font-inter leading-relaxed">{aiAnalysis.summary}</p>
                <div className="flex flex-wrap items-center gap-4 text-[12px] font-mono-code pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="opacity-70">Sentiment:</span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        aiAnalysis.sentiment === 'Bullish'
                          ? 'bg-[#00e676]/20 text-[#00e676]'
                          : aiAnalysis.sentiment === 'Bearish'
                          ? 'bg-[#ff3b30]/20 text-[#ff3b30]'
                          : 'bg-gray-500/20 text-gray-300'
                      }`}
                    >
                      {aiAnalysis.sentiment}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="opacity-70">AI Confidence:</span>
                    <span className="font-bold text-[#0049db]">{aiAnalysis.score}/100</span>
                  </div>
                </div>

                {aiAnalysis.keyDrivers && aiAnalysis.keyDrivers.length > 0 && (
                  <div className="pt-2">
                    <div className="text-[11px] font-mono-code uppercase font-bold mb-1 opacity-70">
                      Key Catalysts:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-[12px] font-inter opacity-90">
                      {aiAnalysis.keyDrivers.map((driver, idx) => (
                        <li key={idx}>{driver}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="text-[12px] pt-1 font-inter italic border-t border-gray-500/30">
                  <strong className="font-mono-code font-semibold not-italic">Technical Outlook:</strong>{' '}
                  {aiAnalysis.technicalOutlook}
                </div>
              </div>
            ) : aiError ? (
              <div className="text-[12px] text-[#ff3b30] font-mono-code py-2">{aiError}</div>
            ) : null}
          </div>

          {/* Paper Trading Execution Simulator */}
          <div
            className={`p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
              isProDark ? 'bg-[#0b0e14] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
            }`}
          >
            <div>
              <div className="font-mono-code font-bold text-[13px]">
                Order Execution Simulator
              </div>
              <div className="text-[12px] opacity-70">
                Direct Market Access (DMA) paper trade routing
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center border rounded px-2.5 py-1 ${
                  isProDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
                }`}
              >
                <span className="text-[11px] font-mono-code opacity-70 mr-2">Qty:</span>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={simShares}
                  onChange={(e) => setSimShares(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 font-mono-code text-[12px] outline-none text-right font-bold bg-transparent"
                />
              </div>
              <button
                onClick={() =>
                  alert(
                    `Simulated DMA Order Executed: Purchased ${simShares} units of ${asset.symbol} for $${(
                      simShares * asset.price
                    ).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                  )
                }
                className="px-4 py-2 bg-[#00e676] hover:bg-[#00c853] text-black font-mono-code text-[12px] font-bold rounded transition-colors shadow-sm"
              >
                Execute Buy (${(simShares * asset.price).toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

