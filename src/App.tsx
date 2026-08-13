import { useState, useEffect } from 'react';
import { NavTab, RegionFilter, Asset } from './types';
import {
  INITIAL_INDICES,
  INITIAL_STOCKS,
  INITIAL_CRYPTO,
  INITIAL_FUTURES,
  PRODUCTS_LIST,
  BROKERS_LIST,
  COMMUNITY_POSTS,
} from './data/marketData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { IndicesSection } from './components/IndicesSection';
import { StocksSection } from './components/StocksSection';
import { CryptoFuturesSection } from './components/CryptoFuturesSection';
import { AssetDetailModal } from './components/AssetDetailModal';
import { ProductsView } from './components/ProductsView';
import { CommunityView } from './components/CommunityView';
import { BrokersView } from './components/BrokersView';
import { GetStartedModal } from './components/GetStartedModal';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { ProMarketHeatmap } from './components/ProMarketHeatmap';
import { MultiChartGrid } from './components/MultiChartGrid';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('markets');
  const [activeRegion, setActiveRegion] = useState<RegionFilter>('US');

  const [indices, setIndices] = useState<Asset[]>(INITIAL_INDICES);
  const [stocks, setStocks] = useState<Asset[]>(INITIAL_STOCKS);
  const [crypto, setCrypto] = useState<Asset[]>(INITIAL_CRYPTO);
  const [futures, setFutures] = useState<Asset[]>(INITIAL_FUTURES);

  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isGetStartedOpen, setIsGetStartedOpen] = useState(false);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [isHotkeysOpen, setIsHotkeysOpen] = useState(false);
  const [isLiveUpdating, setIsLiveUpdating] = useState(true);

  // Pro Terminal View modes: 'standard' | 'heatmap' | 'multichart'
  const [proLayout, setProLayout] = useState<'standard' | 'heatmap' | 'multichart'>('standard');

  // Pro Dark Theme state
  const [isProDark, setIsProDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('fincore_pro_dark') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('fincore_pro_dark', String(isProDark));
      if (isProDark) {
        document.body.classList.add('pro-dark');
      } else {
        document.body.classList.remove('pro-dark');
      }
    } catch {
      // ignore
    }
  }, [isProDark]);

  // Global Keyboard Hotkeys Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is inside an input/textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'd' || e.key === 'D') {
        setIsProDark((prev) => !prev);
      } else if (e.key === 'l' || e.key === 'L') {
        setIsLiveUpdating((prev) => !prev);
      } else if (e.key === 'w' || e.key === 'W') {
        setIsWatchlistOpen((prev) => !prev);
      } else if (e.key === 'b' || e.key === 'B') {
        setIsGetStartedOpen((prev) => !prev);
      } else if (e.key === '?') {
        setIsHotkeysOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSelectedAsset(null);
        setIsGetStartedOpen(false);
        setIsWatchlistOpen(false);
        setIsHotkeysOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Watchlist stored in localStorage
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fincore_watchlist');
      return saved ? JSON.parse(saved) : ['spx', 'nvda', 'btcusd'];
    } catch {
      return ['spx', 'nvda', 'btcusd'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('fincore_watchlist', JSON.stringify(watchlistIds));
    } catch {
      // ignore
    }
  }, [watchlistIds]);

  const toggleWatchlist = (assetId: string) => {
    setWatchlistIds((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    );
  };

  // Combine all assets for search & watchlist mapping
  const allAssets = [...indices, ...stocks, ...crypto, ...futures];
  const watchlistAssets = allAssets.filter((a) => watchlistIds.includes(a.id));

  // Live price fluctuation simulation ticker
  useEffect(() => {
    if (!isLiveUpdating) return;

    const interval = setInterval(() => {
      const updateList = (list: Asset[]) =>
        list.map((asset) => {
          // 45% chance to tick a price
          if (Math.random() < 0.45) {
            const deltaPercent = (Math.random() - 0.48) * 0.18; // small tick
            const newPrice = Math.max(0.01, asset.price * (1 + deltaPercent / 100));
            const newChangePercent = asset.changePercent + deltaPercent * 0.1;
            const newChart = [...asset.chartData.slice(1), newPrice];

            return {
              ...asset,
              price: parseFloat(newPrice.toFixed(2)),
              changePercent: parseFloat(newChangePercent.toFixed(2)),
              chartData: newChart,
            };
          }
          return asset;
        });

      setIndices((prev) => updateList(prev));
      setStocks((prev) => updateList(prev));
      setCrypto((prev) => updateList(prev));
      setFutures((prev) => updateList(prev));
    }, 1800);

    return () => clearInterval(interval);
  }, [isLiveUpdating]);

  return (
    <div
      className={`min-h-screen font-inter flex flex-col justify-between transition-colors ${
        isProDark ? 'bg-[#0b0e14] text-[#d1d4dc]' : 'bg-[#f7f9ff] text-[#181c21]'
      }`}
    >
      <div>
        {/* Header Navigation with Marquee & Pro controls */}
        <Header
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          allAssets={allAssets}
          onSelectAsset={(asset) => setSelectedAsset(asset)}
          onOpenGetStarted={() => setIsGetStartedOpen(true)}
          isLiveUpdating={isLiveUpdating}
          onToggleLiveUpdate={() => setIsLiveUpdating(!isLiveUpdating)}
          watchlistCount={watchlistIds.length}
          onOpenWatchlist={() => setIsWatchlistOpen(true)}
          isProDark={isProDark}
          onToggleProDark={() => setIsProDark(!isProDark)}
          proLayout={proLayout}
          onChangeProLayout={setProLayout}
          onOpenHotkeys={() => setIsHotkeysOpen(true)}
        />

        {/* Main Content Area */}
        <main className="pt-24 min-h-[85vh]">
          {activeTab === 'markets' && (
            <div className="flex flex-col w-full">
              {/* Layout Mode 1: Standard Overview */}
              {proLayout === 'standard' && (
                <>
                  {/* Hero Section */}
                  <HeroSection
                    activeRegion={activeRegion}
                    onSelectRegion={(region) => setActiveRegion(region)}
                  />

                  {/* Main Content Grid */}
                  <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 pb-24 flex flex-col gap-12 md:gap-16">
                    {/* Indices Section */}
                    <IndicesSection
                      indices={indices}
                      onSelectAsset={(asset) => setSelectedAsset(asset)}
                    />

                    {/* US Stocks Section */}
                    <StocksSection
                      stocks={stocks}
                      onSelectAsset={(asset) => setSelectedAsset(asset)}
                    />

                    {/* Crypto & Futures Split Section */}
                    <CryptoFuturesSection
                      cryptoAssets={crypto}
                      futuresAssets={futures}
                      onSelectAsset={(asset) => setSelectedAsset(asset)}
                    />
                  </div>
                </>
              )}

              {/* Layout Mode 2: Pro Market Heatmap */}
              {proLayout === 'heatmap' && (
                <ProMarketHeatmap
                  allAssets={allAssets}
                  onSelectAsset={(asset) => setSelectedAsset(asset)}
                  isProDark={isProDark}
                />
              )}

              {/* Layout Mode 3: 4-Chart Workstation */}
              {proLayout === 'multichart' && (
                <MultiChartGrid
                  assets={allAssets}
                  onSelectAsset={(asset) => setSelectedAsset(asset)}
                  isProDark={isProDark}
                />
              )}
            </div>
          )}

          {activeTab === 'products' && <ProductsView products={PRODUCTS_LIST} />}

          {activeTab === 'community' && <CommunityView posts={COMMUNITY_POSTS} />}

          {activeTab === 'brokers' && <BrokersView brokers={BROKERS_LIST} />}
        </main>
      </div>

      {/* Footer */}
      <footer
        className={`w-full py-8 mt-auto border-t transition-colors ${
          isProDark
            ? 'bg-[#0b0e14] border-[#1e222d] text-[#848e9c]'
            : 'bg-[#ebeef5] border-[#E0E3EB] text-[#6A6D78]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[12px]">
          <div>© 2026 FINCORE Terminal. Institutional Grade Real-time Terminal Data.</div>
          <div className="flex gap-6 font-mono-code">
            <button
              onClick={() => setActiveTab('markets')}
              className="hover:text-[#0049db] transition-colors"
            >
              Markets
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className="hover:text-[#0049db] transition-colors"
            >
              Products
            </button>
            <button
              onClick={() => alert('FINCORE Terminal Security: All workspace data encrypted locally.')}
              className="hover:text-[#0049db] transition-colors"
            >
              Security
            </button>
            <button
              onClick={() => setIsHotkeysOpen(true)}
              className="hover:text-[#0049db] transition-colors flex items-center gap-1 font-bold"
            >
              <kbd className="px-1.5 py-0.5 rounded bg-[#0049db] text-white text-[10px]">?</kbd>
              Hotkeys
            </button>
          </div>
        </div>
      </footer>

      {/* Asset Detail Modal */}
      <AssetDetailModal
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        isWatchlisted={selectedAsset ? watchlistIds.includes(selectedAsset.id) : false}
        onToggleWatchlist={toggleWatchlist}
        isProDark={isProDark}
      />

      {/* Get Started / Terminal Setup Modal */}
      <GetStartedModal
        isOpen={isGetStartedOpen}
        onClose={() => setIsGetStartedOpen(false)}
        isLiveUpdating={isLiveUpdating}
        onToggleLiveUpdate={() => setIsLiveUpdating(!isLiveUpdating)}
      />

      {/* Watchlist Drawer */}
      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        watchlistAssets={watchlistAssets}
        onSelectAsset={(asset) => setSelectedAsset(asset)}
        onRemoveFromWatchlist={toggleWatchlist}
      />

      {/* Keyboard Hotkeys Modal */}
      <KeyboardShortcutsModal
        isOpen={isHotkeysOpen}
        onClose={() => setIsHotkeysOpen(false)}
        isProDark={isProDark}
      />
    </div>
  );
}

