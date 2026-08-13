import React from 'react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isProDark?: boolean;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
  isProDark = false,
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: '/', desc: 'Focus global symbol search' },
    { key: 'D', desc: 'Toggle Pro Dark / Light Terminal theme' },
    { key: 'L', desc: 'Pause / Resume real-time market data stream' },
    { key: 'W', desc: 'Open / Close saved watchlist drawer' },
    { key: 'B', desc: 'Open simulated order execution terminal' },
    { key: 'Esc', desc: 'Dismiss any open modal or drawer' },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div
        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-6 ${
          isProDark
            ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#181c21]'
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#E0E3EB]/40">
          <div className="flex items-center gap-2 font-hanken font-bold text-[18px]">
            <span className="material-symbols-outlined text-[#0049db]">keyboard</span>
            Terminal Hotkeys & Navigation
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#848e9c] hover:text-white hover:bg-[#2a2e39]"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="space-y-3 font-mono-code text-[13px]">
          {shortcuts.map((s, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between p-2.5 rounded-lg border ${
                isProDark ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-[#f1f4fb] border-[#E0E3EB]'
              }`}
            >
              <span className="text-[12px] font-sans text-gray-400">{s.desc}</span>
              <kbd className="px-2.5 py-1 rounded bg-[#0049db] text-white font-bold text-[12px] shadow-2xs">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-[#0049db] hover:bg-[#2962ff] text-white font-mono-code text-[12px] font-bold rounded-lg transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
