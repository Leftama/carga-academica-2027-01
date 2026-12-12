import React from 'react';
import { Monitor, Cpu, Layers, RotateCcw, X } from 'lucide-react';
import {
  ModalityFilter,
  SectionFilter,
  SectionFilterOption,
  getRoomStyle,
  getSectionStyle,
} from '../data/scheduleData';

interface HudFilterBarProps {
  modality: ModalityFilter;
  section: SectionFilter;
  sectionOptions: SectionFilterOption[];
  roomFilter: string | null;
  activeModules: number;
  totalModules: number;
  onChangeModality: (next: ModalityFilter) => void;
  onChangeSection: (next: SectionFilter) => void;
  onClearRoom: () => void;
  onResetAll: () => void;
}

export const HudFilterBar: React.FC<HudFilterBarProps> = ({
  modality,
  section,
  sectionOptions,
  roomFilter,
  activeModules,
  totalModules,
  onChangeModality,
  onChangeSection,
  onClearRoom,
  onResetAll,
}) => {
  const hasAnyFilter = modality !== 'ALL' || section !== 'ALL' || roomFilter !== null;
  const roomStyle = roomFilter ? getRoomStyle(roomFilter) : null;

  return (
    <section
      aria-label="Filtros dinámicos de horario"
      className="hud-panel hud-chamfer p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Modality Segmented Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wider text-[#88a0bd] mr-1">
            Modalidad:
          </span>
          <button
            type="button"
            onClick={() => onChangeModality('ALL')}
            className={`hud-chamfer-sm flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              modality === 'ALL'
                ? 'bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/70 shadow-[0_0_12px_rgba(0,243,255,0.2)]'
                : 'bg-[#121523] text-[#9db4d0] border border-white/10 hover:border-[#00f3ff]/40 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Todas las clases</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeModality('Presencial')}
            className={`hud-chamfer-sm flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              modality === 'Presencial'
                ? 'bg-[#00ffaa]/18 text-[#00ffaa] border border-[#00ffaa]/70 shadow-[0_0_12px_rgba(0,255,170,0.2)]'
                : 'bg-[#121523] text-[#9db4d0] border border-white/10 hover:border-[#00ffaa]/40 hover:text-white'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Presencial en Labs</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeModality('Online')}
            className={`hud-chamfer-sm flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              modality === 'Online'
                ? 'bg-[#ff0055]/20 text-[#ff4d88] border border-[#ff0055]/75 shadow-[0_0_12px_rgba(255,0,85,0.22)]'
                : 'bg-[#121523] text-[#9db4d0] border border-white/10 hover:border-[#ff0055]/45 hover:text-white'
            }`}
          >
            <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Clases Online</span>
          </button>
        </div>

        {/* Active Match Counter & Reset */}
        <div className="flex flex-wrap items-center gap-3">
          {roomFilter && roomStyle && (
            <button
              type="button"
              onClick={onClearRoom}
              className={`hud-chamfer-sm flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${roomStyle.bgClass} ${roomStyle.borderClass} ${roomStyle.textClass}`}
            >
              <span>Sala: {roomStyle.shortLabel}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <div className="font-mono-hud text-xs text-[#9db4d0]">
            Bloques activos:{' '}
            <span className="text-[#00f3ff] font-bold">{activeModules}</span> / {totalModules}{' '}
            mód.
          </div>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={onResetAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#ffaa00] border border-[#ffaa00]/40 bg-[#ffaa00]/10 hover:bg-[#ffaa00]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Restablecer</span>
            </button>
          )}
        </div>
      </div>

      {/* Section / Course Quick Filters (Dynamic) */}
      <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold tracking-wider text-[#88a0bd] mr-1">
          Sección / Asignatura:
        </span>
        {sectionOptions.map((item) => {
          const active = section === item.id;
          const secStyle = item.id === 'ALL' ? null : getSectionStyle(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(item.id)}
              style={
                active && secStyle
                  ? {
                      backgroundColor: secStyle.bgRgba,
                      borderColor: secStyle.borderRgba,
                      color: secStyle.textHex,
                      boxShadow: secStyle.glowStyle,
                    }
                  : undefined
              }
              className={`px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors border cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                active && !secStyle
                  ? 'bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/75'
                  : !active
                    ? 'bg-[#0e101b] text-[#9db4d0] border-white/10 hover:border-[#00f3ff]/40 hover:text-white'
                    : ''
              }`}
            >
              {secStyle && (
                <span
                  className="mr-1.5 inline-block h-2 w-2 align-middle"
                  style={{
                    backgroundColor: secStyle.hex,
                    boxShadow: `0 0 6px ${secStyle.hex}`,
                  }}
                  aria-hidden="true"
                />
              )}
              <span className="font-mono-hud">{item.label}</span>
              <span className="ml-1.5 text-[11px] opacity-75">· {item.sublabel}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
