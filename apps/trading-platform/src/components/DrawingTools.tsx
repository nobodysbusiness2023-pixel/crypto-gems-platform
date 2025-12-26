'use client'

import { useChartStore } from '@/stores/chartStore'

export default function DrawingTools() {
  const { selectedTool, setSelectedTool, drawings, clearDrawings, drawMode } = useChartStore()

  const tools = [
    { id: 'trendline' as const, name: 'Trendline', icon: '📈', description: 'Draw trendline' },
    { id: 'horizontal' as const, name: 'Horizontal', icon: '━', description: 'Horizontal line (support/resistance)' },
    { id: 'vertical' as const, name: 'Vertical', icon: '┃', description: 'Vertical line (time marker)' },
    { id: 'rectangle' as const, name: 'Rectangle', icon: '▭', description: 'Draw rectangle zone' },
    { id: 'fibonacci' as const, name: 'Fibonacci', icon: '◇', description: 'Fibonacci retracement' },
  ]

  const handleToolSelect = (toolId: typeof tools[0]['id']) => {
    if (selectedTool === toolId) {
      setSelectedTool(null) // Deselect if clicking the same tool
    } else {
      setSelectedTool(toolId)
    }
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Drawing Tools</h3>
        {drawings.length > 0 && (
          <button
            onClick={clearDrawings}
            className="text-xs text-red-400 hover:text-red-300 transition"
            title="Clear all drawings"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-2">
        {tools.map((tool) => {
          const isSelected = selectedTool === tool.id

          return (
            <button
              key={tool.id}
              onClick={() => handleToolSelect(tool.id)}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition ${
                isSelected
                  ? 'bg-blue-500/20 border-2 border-blue-500'
                  : 'bg-gray-800/30 border border-gray-700/50 hover:bg-gray-800/50 hover:border-gray-600'
              }`}
              title={tool.description}
            >
              <div className="text-2xl">{tool.icon}</div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-white">{tool.name}</div>
                <div className="text-xs text-gray-400">{tool.description}</div>
              </div>
              {isSelected && (
                <div className="text-blue-400 text-sm">Active</div>
              )}
            </button>
          )
        })}
      </div>

      {drawMode && (
        <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
          <div className="flex items-start space-x-2">
            <div className="text-blue-400 text-sm">💡</div>
            <div>
              <p className="text-xs text-blue-300 font-medium">Drawing Mode Active</p>
              <p className="text-xs text-gray-400 mt-1">
                {selectedTool === 'horizontal' || selectedTool === 'vertical'
                  ? 'Click once on the chart to place the line.'
                  : 'Click twice on the chart to draw. First click = start point, second click = end point.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Active Drawings:</span>
          <span className="font-medium text-white">{drawings.length}</span>
        </div>
      </div>

      {drawings.length > 0 && (
        <div className="mt-3 space-y-2 max-h-32 overflow-y-auto">
          {drawings.map((drawing, index) => (
            <div
              key={drawing.id}
              className="flex items-center justify-between p-2 bg-gray-800/30 rounded text-xs"
            >
              <span className="text-gray-300">
                {drawing.type.charAt(0).toUpperCase() + drawing.type.slice(1)} #{index + 1}
              </span>
              <button
                onClick={() => useChartStore.getState().removeDrawing(drawing.id)}
                className="text-red-400 hover:text-red-300"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
