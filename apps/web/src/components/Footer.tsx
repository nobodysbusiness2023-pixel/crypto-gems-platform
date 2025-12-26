export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-800 bg-black/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Disclaimer */}
        <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <h3 className="text-yellow-400 font-bold text-sm mb-2">⚠️ IMPORTANT DISCLAIMER</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            The information provided on this platform is for informational and educational purposes only.
            A-Eye Digital Solution LLC does not provide financial, investment, or trading advice.
            All data, analysis, and signals are provided "as is" without warranty of any kind, either expressed or implied.
            We make no guarantees regarding accuracy, completeness, or reliability of any information displayed.
            Cryptocurrency trading carries substantial risk of loss and is not suitable for all investors.
            Past performance does not guarantee future results. You should never invest money you cannot afford to lose.
            By using this platform, you acknowledge that A-Eye Digital Solution LLC, its affiliates, and its representatives
            are not liable for any losses or damages arising from your use of this information or any trading decisions you make.
            Always conduct your own research (DYOR) and consult with a qualified financial advisor before making investment decisions.
          </p>
        </div>

        {/* Copyright */}
        <div className="text-center">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} <span className="font-bold text-white">A-Eye Digital Solution LLC</span>. All rights reserved.
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Trading Command Center Market Intelligence Platform
          </p>
        </div>
      </div>
    </footer>
  )
}
