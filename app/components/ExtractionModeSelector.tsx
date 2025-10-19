interface ExtractionMode {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface ExtractionModeSelectorProps {
  selectedMode: string;
  onModeChange: (mode: string) => void;
  enhanceQuality: boolean;
  onEnhanceChange: (enhance: boolean) => void;
  selectedFormat?: string;
  onFormatChange?: (format: string) => void;
}

const MODES: ExtractionMode[] = [
  {
    id: 'LOGO',
    name: 'Logo Extraction',
    description: 'Perfect for extracting logos from products',
    icon: '🎯',
  },
  {
    id: 'DESIGN',
    name: 'Design Extraction',
    description: 'Best for designs on clothing',
    icon: '👕',
  },
  {
    id: 'GRAPHIC',
    name: 'Graphic Extraction',
    description: 'Ideal for graphics & illustrations',
    icon: '🎨',
  },
  {
    id: 'AUTO',
    name: 'Smart Auto',
    description: 'AI automatically detects the best method',
    icon: '✨',
  },
];

const FORMATS = [
  { id: 'png', name: 'PNG', icon: '🖼️', description: 'Best for transparency' },
  { id: 'webp', name: 'WebP', icon: '⚡', description: 'Smaller size' },
  { id: 'jpg', name: 'JPEG', icon: '📷', description: 'No transparency' },
  { id: 'avif', name: 'AVIF', icon: '🚀', description: 'Smallest size' },
  { id: 'svg', name: 'SVG', icon: '📐', description: 'Vector format' },
];

export default function ExtractionModeSelector({
  selectedMode,
  onModeChange,
  enhanceQuality,
  onEnhanceChange,
  selectedFormat = 'png',
  onFormatChange,
}: ExtractionModeSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          Extraction Mode
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                selectedMode === mode.id
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{mode.icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 mb-1">
                    {mode.name}
                  </div>
                  <div className="text-xs text-gray-600">
                    {mode.description}
                  </div>
                </div>
                {selectedMode === mode.id && (
                  <svg
                    className="w-5 h-5 text-blue-500 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={enhanceQuality}
            onChange={(e) => onEnhanceChange(e.target.checked)}
            className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <div className="flex-1">
            <div className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
              <span>🚀 AI Quality Enhancement</span>
              <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded-full">
                PRO
              </span>
            </div>
            <div className="text-sm text-gray-600">
              Apply AI upscaling, restoration & enhancement for crystal-clear results
            </div>
          </div>
        </label>
      </div>

      {onFormatChange && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Output Format
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {FORMATS.map((format) => (
              <button
                key={format.id}
                onClick={() => onFormatChange(format.id)}
                className={`p-3 rounded-lg border-2 transition-all text-center ${
                  selectedFormat === format.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
                title={format.description}
              >
                <div className="text-2xl mb-1">{format.icon}</div>
                <div className="text-xs font-semibold text-gray-700">
                  {format.name}
                </div>
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-500 text-center mt-2">
            {FORMATS.find(f => f.id === selectedFormat)?.description}
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500 text-center">
        💡 Tip: Try &quot;Smart Auto&quot; if you&apos;re not sure which mode to use
      </div>
    </div>
  );
}
