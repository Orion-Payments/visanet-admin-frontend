'use client';

interface ChaosGaugeProps {
  label: string;
  value: number;
  unit: string;
  max: number;
  color: string;
  description: string;
}

export function ChaosGauge({ label, value, unit, max, color, description }: ChaosGaugeProps) {
  const percentage = Math.min(100, (value / max) * 100);
  const strokeDasharray = 251.2; // 2 * pi * 40
  const offset = strokeDasharray - (percentage / 100) * strokeDasharray;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden group">
      <div className="text-center mb-4">
        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{label}</span>
      </div>
      
      <div className="relative flex items-center justify-center w-40 h-40">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r="70"
            className="stroke-outline"
            strokeWidth="8"
            fill="transparent"
          />
          {/* Progress Circle */}
          <circle
            cx="80"
            cy="80"
            r="70"
            style={{ 
              stroke: color,
              strokeDasharray: '440',
              strokeDashoffset: 440 - (440 * percentage) / 100,
              transition: 'stroke-dashoffset 0.5s ease-out, stroke 0.5s ease'
            }}
            strokeWidth="8"
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-on-surface tabular-nums">
            {value.toLocaleString()}
          </span>
          <span className="text-[10px] font-bold text-on-surface-variant uppercase">{unit}</span>
        </div>
      </div>

      <p className="text-[10px] text-on-surface-variant mt-4 text-center leading-tight">
        {description}
      </p>

      {/* Glow Effect */}
      <div 
        className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(circle at center, ${color} 0%, transparent 70%)` }}
      />
    </div>
  );
}
