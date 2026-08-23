const RIDGE_PATH =
  'M0,56 L0,40 L40,14 L70,30 L110,6 L150,26 L190,4 L230,32 L270,18 L310,38 L350,20 L350,56 Z'
const RIDGE_WIDTH = 350

interface SummitProgressProps {
  total: number
  done: number
  label: string
  caption: string
}

export function SummitProgress({ total, done, label, caption }: SummitProgressProps) {
  const ratio = total > 0 ? done / total : 0
  const fillWidth = Math.max(0, Math.min(1, ratio)) * RIDGE_WIDTH

  return (
    <div className="summit-wrap">
      <div className="summit-top">
        <span className="summit-label mono">{label}</span>
        <span className="summit-count mono">
          {done} / {total}
        </span>
      </div>
      <svg className="summit-svg" viewBox={`0 0 ${RIDGE_WIDTH} 56`} preserveAspectRatio="none">
        <defs>
          <clipPath id="summitFillClip">
            <rect x="0" y="0" width={fillWidth} height="56" />
          </clipPath>
          <linearGradient id="summitPeakFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8a86a" />
            <stop offset="100%" stopColor="#d98f52" />
          </linearGradient>
        </defs>
        <path d={RIDGE_PATH} fill="none" stroke="#3a3f4c" strokeWidth="1.5" />
        <g clipPath="url(#summitFillClip)">
          <path d={RIDGE_PATH} fill="url(#summitPeakFill)" opacity="0.85" />
          <path d={RIDGE_PATH} fill="none" stroke="#e8a86a" strokeWidth="1.5" />
        </g>
      </svg>
      <div className="summit-caption mono">
        <div className="dot" />
        <span>{caption}</span>
      </div>
    </div>
  )
}
