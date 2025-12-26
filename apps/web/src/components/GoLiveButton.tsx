'use client'

export default function GoLiveButton() {
  return (
    <div className="relative group">
      {/* Animated glow effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>

      {/* Button */}
      <a
        href="https://tradingcommandcenter.cloud/"
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex items-center justify-center px-12 py-6 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg font-black text-white text-3xl shadow-2xl transform hover:scale-105 transition-all duration-200 overflow-hidden group"
      >
        {/* Animated background shimmer */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-500 transform -skew-x-12 group-hover:translate-x-full"></div>

        {/* Pulsing dot */}
        <span className="relative flex h-4 w-4 mr-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
        </span>

        {/* Text with gradient */}
        <span className="relative z-10 drop-shadow-lg">
          🔴 GO LIVE NOW
        </span>

        {/* Arrow animation */}
        <svg
          className="ml-4 w-8 h-8 transform group-hover:translate-x-2 transition-transform duration-200"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </a>

      {/* Subtext */}
      <p className="text-center mt-3 text-sm font-bold text-orange-400 animate-pulse">
        ⚡ Start Trading Live • Limited Time Offer ⚡
      </p>
    </div>
  )
}
