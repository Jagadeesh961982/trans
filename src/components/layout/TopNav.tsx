export default function TopNav() {
  return (
    <header
      style={{ fontFamily: "'DM Sans', sans-serif" }}
      className="flex items-center justify-between px-5 h-[52px] border-b border-[#e3e6ea] bg-white flex-shrink-0 z-40"
    >
      {/* Left — Record To Report */}
      <div className="flex items-center gap-2 font-bold text-[14px] text-[#1a1d23]">
        <div className="w-7 h-7 bg-[#f97316] rounded-[6px] flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="3" width="6" height="5" rx="1" fill="white" />
            <rect x="9" y="3" width="6" height="5" rx="1" fill="white" opacity=".6" />
            <rect x="1" y="10" width="6" height="3" rx="1" fill="white" opacity=".6" />
            <rect x="9" y="10" width="6" height="3" rx="1" fill="white" opacity=".4" />
          </svg>
        </div>
        Record To Report
      </div>

      {/* Center — Apollo */}
      <div
        className="text-[22px] font-bold tracking-tight"
        style={{ color: '#0ea5c4', fontStyle: 'italic', letterSpacing: '-0.5px' }}
      >
        Apollo
      </div>

      {/* Right — highradius */}
      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1a1d23]">
        <div className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
          H
        </div>
        highradius
      </div>
    </header>
  );
}
