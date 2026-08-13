import React, { useState, useRef, useEffect } from 'react';
import { NavTab, Asset } from '../types';
import { TickerMarquee } from './TickerMarquee';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  allAssets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  onOpenGetStarted: () => void;
  isLiveUpdating: boolean;
  onToggleLiveUpdate: () => void;
  watchlistCount: number;
  onOpenWatchlist: () => void;
  isProDark: boolean;
  onToggleProDark: () => void;
  proLayout: 'standard' | 'heatmap' | 'multichart';
  onChangeProLayout: (layout: 'standard' | 'heatmap' | 'multichart') => void;
  onOpenHotkeys: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  allAssets,
  onSelectAsset,
  onOpenGetStarted,
  isLiveUpdating,
  onToggleLiveUpdate,
  watchlistCount,
  onOpenWatchlist,
  isProDark,
  onToggleProDark,
  proLayout,
  onChangeProLayout,
  onOpenHotkeys,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close search popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredAssets = searchQuery.trim()
    ? allAssets.filter(
        (a) =>
          a.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="fixed top-0 w-full z-50 transition-colors shadow-sm">
      {/* Top Streaming Ticker Tape */}
      <TickerMarquee assets={allAssets} onSelectAsset={onSelectAsset} isProDark={isProDark} />

      {/* Main Header Bar */}
      <div
        className={`h-16 w-full px-4 md:px-8 flex items-center justify-between gap-4 max-w-[1440px] mx-auto border-b backdrop-blur-md transition-colors ${
          isProDark
            ? 'bg-[#0b0e14]/90 border-[#1e222d] text-[#d1d4dc]'
            : 'bg-[#f7f9ff]/90 border-[#E0E3EB] text-[#181c21]'
        }`}
      >
        {/* Left: Brand & Search */}
        <div className="flex items-center gap-6">
          <div
            onClick={() => onSelectTab('markets')}
            className="flex items-center gap-2 cursor-pointer group select-none"
          >
            <div className="w-8 h-8 bg-[#0049db] rounded flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <span className="material-symbols-outlined text-white text-[20px]">query_stats</span>
            </div>
            <div className="flex flex-col">
              <span className="font-hanken text-[18px] font-bold tracking-tight leading-none">
                FINCORE
              </span>
              <span className="text-[9px] font-mono-code font-bold text-[#00e676] tracking-widest mt-0.5">
                PRO TERMINAL
              </span>
            </div>
          </div>

          {/* Search bar */}
          <div ref={searchRef} className="relative hidden lg:block">
            <div
              className={`flex items-center px-3 py-1.5 rounded border gap-2 w-64 focus-within:w-80 transition-all duration-200 ${
                isProDark
                  ? 'bg-[#131722] border-[#2a2e39] focus-within:border-[#0049db]'
                  : 'bg-[#f1f4fb] border-[#E0E3EB] focus-within:border-[#0049db] focus-within:bg-white'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] opacity-60">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder="Search markets (Press '/' to focus)..."
                className="bg-transparent border-none outline-none text-[12px] w-full placeholder:opacity-60 font-inter"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="opacity-60 hover:opacity-100 text-[14px]"
                >
                  ×
                </button>
              )}
            </div>

            {/* Live Search Results Dropdown */}
            {isSearchFocused && searchQuery.trim() !== '' && (
              <div
                className={`absolute top-full left-0 mt-2 w-80 border rounded-lg shadow-2xl overflow-hidden z-50 ${
                  isProDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
                }`}
              >
                <div
                  className={`px-3 py-2 border-b text-[11px] font-mono-code font-medium uppercase ${
                    isProDark ? 'bg-[#0b0e14] border-[#2a2e39] text-[#848e9c]' : 'bg-[#f1f4fb] border-[#E0E3EB] text-[#6A6D78]'
                  }`}
                >
                  Terminal Search Results ({filteredAssets.length})
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {filteredAssets.length > 0 ? (
                    filteredAssets.map((asset) => (
                      <div
                        key={asset.id}
                        onClick={() => {
                          onSelectAsset(asset);
                          setIsSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className={`px-4 py-2.5 cursor-pointer flex items-center justify-between border-b last:border-none transition-colors ${
                          isProDark
                            ? 'border-[#2a2e39]/50 hover:bg-[#1e222d]'
                            : 'border-[#E0E3EB]/50 hover:bg-[#f1f4fb]'
                        }`}
                      >
                        <div>
                          <div className="font-mono-code text-[13px] font-bold">
                            {asset.symbol}
                          </div>
                          <div className="text-[11px] opacity-70 truncate max-w-[150px]">
                            {asset.name}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono-code text-[12px] font-semibold">
                            {asset.category === 'crypto' || asset.category === 'stock'
                              ? `$${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                              : asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </div>
                          <div
                            className={`font-mono-code text-[11px] ${
                              asset.changePercent >= 0 ? 'text-[#00e676]' : 'text-[#ff3b30]'
                            }`}
                          >
                            {asset.changePercent >= 0 ? '+' : ''}
                            {asset.changePercent.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-6 text-center text-[13px] opacity-70">
                      No matching terminal symbols for "{searchQuery}"
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Navigation & Pro View Modes */}
        <div className="hidden lg:flex items-center gap-6">
          <nav className="flex items-center gap-4">
            <button
              onClick={() => onSelectTab('markets')}
              className={`px-2 py-1 text-[13px] font-mono-code font-bold transition-colors ${
                activeTab === 'markets'
                  ? 'text-[#0049db] border-b-2 border-[#0049db]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Markets
            </button>
            <button
              onClick={() => onSelectTab('products')}
              className={`px-2 py-1 text-[13px] font-mono-code font-bold transition-colors ${
                activeTab === 'products'
                  ? 'text-[#0049db] border-b-2 border-[#0049db]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Products
            </button>
            <button
              onClick={() => onSelectTab('community')}
              className={`px-2 py-1 text-[13px] font-mono-code font-bold transition-colors ${
                activeTab === 'community'
                  ? 'text-[#0049db] border-b-2 border-[#0049db]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Community
            </button>
            <button
              onClick={() => onSelectTab('brokers')}
              className={`px-2 py-1 text-[13px] font-mono-code font-bold transition-colors ${
                activeTab === 'brokers'
                  ? 'text-[#0049db] border-b-2 border-[#0049db]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Brokers
            </button>
          </nav>

          {/* Pro Layout Switcher Pills */}
          <div
            className={`flex p-1 rounded-lg border text-[11px] font-mono-code font-bold ${
              isProDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
            }`}
          >
            <button
              onClick={() => onChangeProLayout('standard')}
              className={`px-2.5 py-1 rounded transition-colors ${
                proLayout === 'standard' ? 'bg-[#0049db] text-white shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => onChangeProLayout('heatmap')}
              className={`px-2.5 py-1 rounded transition-colors ${
                proLayout === 'heatmap' ? 'bg-[#0049db] text-white shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              Heatmap
            </button>
            <button
              onClick={() => onChangeProLayout('multichart')}
              className={`px-2.5 py-1 rounded transition-colors ${
                proLayout === 'multichart' ? 'bg-[#0049db] text-white shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              4-Chart
            </button>
          </div>
        </div>

        {/* Right: Pro Controls */}
        <div className="flex items-center gap-3">
          {/* Dark / Light Terminal Theme Toggle Button */}
          <button
            onClick={onToggleProDark}
            className={`p-1.5 rounded-lg border font-mono-code text-[11px] font-bold flex items-center gap-1 transition-colors ${
              isProDark
                ? 'bg-[#131722] border-[#2a2e39] text-[#00e676]'
                : 'bg-[#f1f4fb] border-[#E0E3EB] text-[#0049db]'
            }`}
            title="Toggle Pro Dark / Light Terminal Theme (Press 'D')"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isProDark ? 'dark_mode' : 'light_mode'}
            </span>
            <span className="hidden sm:inline">{isProDark ? 'PRO DARK' : 'LIGHT'}</span>
          </button>

          {/* Hotkeys Button */}
          <button
            onClick={onOpenHotkeys}
            className={`p-1.5 rounded-lg border font-mono-code text-[11px] transition-colors ${
              isProDark ? 'bg-[#131722] border-[#2a2e39] hover:bg-[#1e222d]' : 'bg-[#f1f4fb] border-[#E0E3EB] hover:bg-white'
            }`}
            title="Keyboard Shortcuts"
          >
            <span className="material-symbols-outlined text-[18px]">keyboard</span>
          </button>

          {/* Live Stream Toggle Badge */}
          <button
            onClick={onToggleLiveUpdate}
            title="Toggle Live Ticker Feed (Press 'L')"
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] font-mono-code font-bold border transition-colors ${
              isLiveUpdating
                ? 'bg-[#00e676]/10 text-[#00e676] border-[#00e676]/30'
                : 'bg-gray-500/10 text-gray-400 border-gray-500/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isLiveUpdating ? 'bg-[#00e676] animate-pulse' : 'bg-gray-400'
              }`}
            />
            {isLiveUpdating ? 'LIVE STREAM' : 'PAUSED'}
          </button>

          {/* Watchlist Quick Access */}
          <button
            onClick={onOpenWatchlist}
            className={`relative p-1.5 rounded transition-colors ${
              isProDark ? 'hover:bg-[#131722]' : 'hover:bg-[#f1f4fb]'
            }`}
            title="Watchlist"
          >
            <span className="material-symbols-outlined text-[20px]">star</span>
            {watchlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#0049db] text-white text-[9px] font-mono-code font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {watchlistCount}
              </span>
            )}
          </button>

          {/* Get Started Button */}
          <button
            onClick={onOpenGetStarted}
            className="hidden sm:block px-4 py-1.5 bg-[#0049db] hover:bg-[#2962ff] text-white text-[12px] font-mono-code font-bold rounded shadow-sm transition-colors"
          >
            Connect API
          </button>
        </div>
      </div>
    </header>
  );
};

