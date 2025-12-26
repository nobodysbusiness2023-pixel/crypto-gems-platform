'use client'

import { useCryptoNews } from '@/hooks/useMarketData'
import { formatDistanceToNow } from 'date-fns'

export default function NewsFeed() {
  const { data: news, isLoading } = useCryptoNews(15)

  return (
    <div className="glass rounded-lg p-6 sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto animate-fade-in">
      <div className="flex items-center justify-between mb-4 sticky top-0 bg-gray-900/95 backdrop-blur pb-3 -mt-1">
        <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
          📰 Latest News
        </h2>
        <span className="text-xs text-gray-400">Live Feed</span>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="animate-pulse space-y-2">
              <div className="h-4 bg-gray-800 rounded w-3/4"></div>
              <div className="h-3 bg-gray-800 rounded w-1/2"></div>
              <div className="h-12 bg-gray-800 rounded"></div>
            </div>
          ))}
        </div>
      ) : !news || news.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400">No news available</p>
        </div>
      ) : (
        <div className="space-y-4">
          {news.map((article) => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition border border-gray-700/50 hover:border-purple-500/50 group"
            >
              {article.imageurl && (
                <div className="mb-3 overflow-hidden rounded-lg">
                  <img
                    src={article.imageurl}
                    alt={article.title}
                    className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
              )}

              <h3 className="font-semibold text-white group-hover:text-blue-400 transition mb-2 line-clamp-2">
                {article.title}
              </h3>

              <p className="text-sm text-gray-400 line-clamp-3 mb-3">
                {article.body}
              </p>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-purple-500/10 text-purple-300 rounded">
                    {article.source}
                  </span>
                  {article.categories && Array.isArray(article.categories) && article.categories.slice(0, 2).map((cat, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gray-700/50 text-gray-300 rounded">
                      {cat}
                    </span>
                  ))}
                </div>
                <span className="text-gray-500">
                  {formatDistanceToNow(new Date(article.published_on * 1000), { addSuffix: true })}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
