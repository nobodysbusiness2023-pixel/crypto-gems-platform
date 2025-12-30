'use client'

interface ProgressTrackerProps {
  progress: number
  completedCount: number
  totalCount: number
}

export default function ProgressTracker({ progress, completedCount, totalCount }: ProgressTrackerProps) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass rounded-xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-gray-400">
            Progress: {completedCount} / {totalCount} Lessons
          </span>
          <span className="text-sm font-bold text-blue-400">
            {Math.round(progress)}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="relative h-4 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
          {progress > 0 && (
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-full animate-pulse opacity-50"
              style={{ width: `${progress}%` }}
            />
          )}
        </div>

        {/* Milestones */}
        <div className="flex justify-between mt-4">
          {[25, 50, 75, 100].map((milestone) => (
            <div
              key={milestone}
              className={`text-xs font-semibold transition-colors ${
                progress >= milestone ? 'text-purple-400' : 'text-gray-600'
              }`}
            >
              {milestone === 25 && '🌱'}
              {milestone === 50 && '🌿'}
              {milestone === 75 && '🌳'}
              {milestone === 100 && '🏆'}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
