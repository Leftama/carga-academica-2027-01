import React from 'react';
import {
  FlattenedBlock,
  RoomOccupancyStat,
  formatModulesToHoursLabel,
  modulesToDecimalHours,
} from '../data/scheduleData';

interface TacticalAnalyticsProps {
  totalModules: number;
  activeModules: number;
  activeBlocks: FlattenedBlock[];
  allRoomStats: RoomOccupancyStat[];
  activeRoomFilter: string | null;
  onToggleRoomFilter: (room: string) => void;
}

interface GaugeProps {
  label: string;
  valueText: string;
  subText: string;
  percent: number;
  accentHex: string;
}

const CyberRadialGauge: React.FC<GaugeProps> = ({
  label,
  valueText,
  subText,
  percent,
  accentHex,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  // 240-degree arc
  const arcLength = circumference * (240 / 360);
  const filledLength = arcLength * (clamped / 100);

  return (
    <div className="hud-panel hud-chamfer flex flex-col items-center justify-between p-4 text-center">
      <span className="text-xs font-semibold tracking-wider text-[#9db4d0]">{label}</span>

      <div className="relative my-2 flex items-center justify-center w-36 h-32">
        <svg viewBox="0 0 130 120" className="w-full h-full overflow-visible" aria-hidden="true">
          {/* Outer tick ring */}
          <circle
            cx="65"
            cy="65"
            r="58"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          {/* Track Arc */}
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="8"
            strokeLinecap="butt"
            strokeDasharray={`${arcLength} ${circumference}`}
            transform="rotate(150 65 65)"
          />
          {/* Value Arc */}
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke={accentHex}
            strokeWidth="8"
            strokeLinecap="butt"
            strokeDasharray={`${filledLength} ${circumference}`}
            transform="rotate(150 65 65)"
            style={{
              filter: `drop-shadow(0 0 6px ${accentHex}88)`,
              transition: 'stroke-dasharray 280ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span
            className="font-mono-hud text-2xl font-bold leading-none"
            style={{ color: accentHex }}
          >
            {valueText}
          </span>
          <span className="mt-1 font-mono-hud text-[11px] text-[#9db4d0]">{subText}</span>
        </div>
      </div>

      <div className="font-mono-hud text-xs text-[#88a0bd]">
        Capacidad asignada: <span className="text-white">{clamped.toFixed(1)}%</span>
      </div>
    </div>
  );
};

export const TacticalAnalytics: React.FC<TacticalAnalyticsProps> = ({
  totalModules,
  activeModules,
  activeBlocks,
  allRoomStats,
  activeRoomFilter,
  onToggleRoomFilter,
}) => {
  const activePercent = (activeModules / totalModules) * 100;
  const activeHoursLabel = formatModulesToHoursLabel(activeModules);
  const activeDecimalHours = modulesToDecimalHours(activeModules);

  const presencialModules = activeBlocks
    .filter((b) => b.tipo === 'Presencial')
    .reduce((acc, b) => acc + b.modulos, 0);
  const onlineModules = activeBlocks
    .filter((b) => b.tipo === 'Online')
    .reduce((acc, b) => acc + b.modulos, 0);

  const presencialRatio = activeModules > 0 ? (presencialModules / activeModules) * 100 : 0;

  return (
    <section id="analitica" aria-label="Panel Tactical Analytics" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#e6f1ff]">
            Analítica Táctica de Carga
          </h2>
          <p className="text-sm text-[#9db4d0]">
            Métricas en tiempo real y porcentaje de ocupación por laboratorio y entorno virtual
          </p>
        </div>
        <span className="font-mono-hud text-xs text-[#00f3ff]">
          Base: 32 módulos semanales · 40 min/mód.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3 Cyberpunk Speedometer Gauges */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          <CyberRadialGauge
            label="Módulos Activos"
            valueText={`${activeModules}`}
            subText={`de ${totalModules} totales`}
            percent={activePercent}
            accentHex="#00f3ff"
          />

          <CyberRadialGauge
            label="Horas Cronológicas"
            valueText={activeHoursLabel}
            subText={`${activeDecimalHours.toFixed(2)} hrs/sem`}
            percent={activePercent}
            accentHex="#00ffaa"
          />

          <CyberRadialGauge
            label="Presencialidad Labs"
            valueText={`${presencialRatio.toFixed(1)}%`}
            subText={`${presencialModules} lab · ${onlineModules} online`}
            percent={presencialRatio}
            accentHex="#ff0055"
          />
        </div>

        {/* Occupancy Breakdown by Lab / Room */}
        <div className="hud-panel hud-chamfer p-4 sm:p-5 lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
            <h3 className="font-display text-sm font-bold tracking-wide text-[#e6f1ff]">
              Ocupación por Laboratorio
            </h3>
            <span className="text-xs text-[#88a0bd]">Clic para filtrar sala</span>
          </div>

          <div className="space-y-3">
            {allRoomStats.map((stat) => {
              const isSelected = activeRoomFilter === stat.sala;
              return (
                <button
                  key={stat.sala}
                  type="button"
                  onClick={() => onToggleRoomFilter(stat.sala)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-2 transition-colors border cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00f3ff] ${
                    isSelected
                      ? 'bg-white/[0.06] border-[#00f3ff]/60'
                      : 'bg-transparent border-transparent hover:bg-white/[0.03] hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0"
                        style={{
                          backgroundColor: stat.style.hex,
                          boxShadow: `0 0 8px ${stat.style.hex}`,
                        }}
                        aria-hidden="true"
                      />
                      <span className="font-semibold text-[#e6f1ff]">{stat.sala}</span>
                      <span className="text-[11px] text-[#88a0bd]">· {stat.tipo}</span>
                    </div>

                    <div className="font-mono-hud flex items-center gap-2">
                      <span className="text-[#9db4d0]">{stat.modules} mód.</span>
                      <span className="font-bold" style={{ color: stat.style.hex }}>
                        {stat.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Cyber Segmented Bar */}
                  <div className="h-2 w-full bg-[#090b12] overflow-hidden border border-white/10">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${stat.percentage}%`,
                        backgroundColor: stat.style.hex,
                        boxShadow: `0 0 10px ${stat.style.hex}80`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
