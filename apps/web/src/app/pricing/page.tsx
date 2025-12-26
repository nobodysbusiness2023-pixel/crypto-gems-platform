import Header from '@/components/Header'
import Link from 'next/link'

export default function PricingPage() {
  const features = {
    free: [
      '10 scanner searches per day',
      '15-minute delayed data',
      '1 watchlist (10 coins max)',
      'Basic price alerts (5 max)',
      'Community support',
      'Weekly newsletter',
    ],
    premium: [
      '✨ All Free features',
      '🚀 Unlimited scanner searches',
      '⚡ Real-time data (no delay)',
      '⭐ 5 watchlists (100 coins each)',
      '🔔 Advanced multi-condition alerts',
      '📊 Advanced charting tools',
      '🤖 AI Agent Chat & Call Support',
      '📈 Historical performance tracking',
      '💎 Early access to hot picks',
      '🐳 Whale movement alerts',
      '👥 Private Discord community',
      '⚙️ Priority support',
    ],
    pro: [
      '💎 All Premium features',
      '♾️ Unlimited watchlists',
      '🔌 API access',
      '📡 Webhook integrations',
      '🤝 White-label reports',
      '👨‍💼 Dedicated account manager',
      '📚 Custom feature requests',
      '🎯 Institutional scanner tools',
      '💹 Trading bot integration',
    ],
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <Header />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Find the next 100x gem with professional-grade tools. One good trade pays for itself.
          </p>
        </div>

        {/* TradingCommandCenter Bonus Banner */}
        <div className="mb-12 p-6 glass rounded-lg border-2 border-orange-500/50 bg-gradient-to-r from-orange-500/10 to-purple-500/10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4">
              <div className="text-4xl">🎁</div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1">
                  TradingCommandCenter.com Members Get Premium FREE!
                </h3>
                <p className="text-gray-300">
                  Already a TradingCommandCenter subscriber? Sign in with your account to unlock Premium features as a bonus!
                </p>
              </div>
            </div>
            <Link
              href="https://tradingcommandcenter.cloud/"
              target="_blank"
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-600 text-white font-bold rounded-lg hover:from-orange-600 hover:to-pink-700 transition whitespace-nowrap"
            >
              Visit TradingCommandCenter →
            </Link>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* Free Tier */}
          <div className="glass rounded-lg p-8 border border-gray-700">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
              <div className="text-4xl font-bold text-gray-400 mb-2">$0</div>
              <p className="text-gray-500">Get started with basics</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.free.map((feature, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <span className="text-green-400 mt-1">✓</span>
                  <span className="text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>

            <button className="w-full px-6 py-3 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 transition">
              Get Started Free
            </button>
          </div>

          {/* Premium Tier - Most Popular */}
          <div className="glass rounded-lg p-8 border-2 border-purple-500 relative transform scale-105 shadow-2xl shadow-purple-500/20">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="px-4 py-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white text-sm font-bold rounded-full">
                MOST POPULAR
              </span>
            </div>

            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">Premium</h3>
              <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
                $19.99
                <span className="text-lg text-gray-400">/month</span>
              </div>
              <p className="text-gray-400">For serious traders</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.premium.map((feature, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <span className="text-purple-400 mt-1">✓</span>
                  <span className="text-gray-200">{feature}</span>
                </li>
              ))}
            </ul>

            <button className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-700 transition">
              Upgrade to Premium
            </button>

            <div className="mt-4 text-center">
              <p className="text-xs text-gray-400">
                💰 ROI: One 10x trade covers 4+ years of subscription
              </p>
            </div>
          </div>

          {/* Pro Tier */}
          <div className="glass rounded-lg p-8 border border-gray-700">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-500 bg-clip-text text-transparent mb-2">
                $49.99
                <span className="text-lg text-gray-400">/month</span>
              </div>
              <p className="text-gray-400">For institutions & teams</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.pro.map((feature, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <span className="text-cyan-400 mt-1">✓</span>
                  <span className="text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>

            <button className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-cyan-700 transition">
              Contact Sales
            </button>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="glass rounded-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Frequently Asked Questions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-bold text-white mb-2">
                What happens to my watchlists if I downgrade?
              </h4>
              <p className="text-gray-400">
                Your watchlists are preserved, but you'll only be able to view/edit the first one until you upgrade again.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-2">
                Do TradingCommandCenter members really get Premium free?
              </h4>
              <p className="text-gray-400">
                Yes! Simply sign in with your TradingCommandCenter account and Premium features activate automatically as a thank-you bonus.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-2">
                What's the AI Agent chat feature?
              </h4>
              <p className="text-gray-400">
                Premium and Pro users get access to our AI Agent that can chat with you in real-time or even make calls to discuss market insights and answer questions.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-2">
                Can I cancel anytime?
              </h4>
              <p className="text-gray-400">
                Absolutely! No contracts, no commitments. Cancel anytime and you'll have access until the end of your billing period.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-2">
                What's the difference between real-time and 15-minute delayed data?
              </h4>
              <p className="text-gray-400">
                Free users see prices from 15 minutes ago. Premium users see live prices updated every few seconds - critical for catching fast-moving opportunities.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-2">
                Is there a refund policy?
              </h4>
              <p className="text-gray-400">
                Yes! If you're not satisfied within the first 7 days, we'll refund your subscription, no questions asked.
              </p>
            </div>
          </div>
        </div>

        {/* Social Proof */}
        <div className="text-center glass rounded-lg p-8">
          <h3 className="text-2xl font-bold text-white mb-6">
            Join 10,000+ Crypto Traders Finding Gems Daily
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4">
              <div className="text-3xl mb-2">🚀</div>
              <div className="text-2xl font-bold text-purple-400">327%</div>
              <div className="text-sm text-gray-400">Avg. portfolio growth</div>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">💎</div>
              <div className="text-2xl font-bold text-green-400">1,247</div>
              <div className="text-sm text-gray-400">Gems discovered this month</div>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-2xl font-bold text-yellow-400">4.9/5</div>
              <div className="text-sm text-gray-400">User satisfaction</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
