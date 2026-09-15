export default function ZoomControl({
  onZoomIn,
  onZoomOut,
  onReset,
  onFitScreen,
  onFullscreen,
  isMaxScale = false,
  isMinScale = false,
}) {
  const buttonClass =
    "w-10 h-10 flex items-center justify-center rounded-xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white/95 dark:disabled:hover:bg-gray-900/95";

  return (
    <div className="absolute z-40 bottom-6 right-6 flex flex-col gap-2">
      <button
        type="button"
        onClick={onZoomIn}
        disabled={isMaxScale}
        className={buttonClass}
        title="Perbesar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onZoomOut}
        disabled={isMinScale}
        className={buttonClass}
        title="Perkecil"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12h16" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onFitScreen}
        className={buttonClass}
        title="Sesuaikan Layar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={onReset}
        className={buttonClass}
        title="Reset Tampilan"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={onFullscreen}
        className={buttonClass}
        title="Layar Penuh"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m-4 12h2a2 2 0 002-2v-2"
          />
        </svg>
      </button>
    </div>
  );
}