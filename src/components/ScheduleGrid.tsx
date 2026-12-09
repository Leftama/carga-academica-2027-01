import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Monitor,
  Cpu,
  LayoutGrid,
  List,
  X,
  Filter,
} from 'lucide-react';
import {
  WEEK_DAYS,
  SCHEDULE_DATA,
  FlattenedBlock,
  ModalityFilter,
  SectionFilter,
  matchesFilter,
  getRoomStyle,
  timeToMinutes,
  formatModulesToHoursLabel,
  ROOM_STYLES,
} from '../data/scheduleData';

interface ScheduleGridProps {
  modality: ModalityFilter;
  section: SectionFilter;
  roomFilter: string | null;
  selectedBlock: FlattenedBlock | null;
  onSelectBlock: (block: FlattenedBlock | null) => void;
  onFilterBySection: (section: SectionFilter) => void;
  onFilterByRoom: (room: string) => void;
}

const GRID_START_MIN = 8 * 60; // 08:00
const GRID_END_MIN = 21 * 60 + 30; // 21:30
const TOTAL_GRID_MIN = GRID_END_MIN - GRID_START_MIN; // 810 mins
const HOUR_MARKS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

export const ScheduleGrid: React.FC<ScheduleGridProps> = ({
  modality,
  section,
  roomFilter,
  selectedBlock,
  onSelectBlock,
  onFilterBySection,
  onFilterByRoom,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  const dayMap = new Map<string, FlattenedBlock[]>();
  WEEK_DAYS.forEach((day) => dayMap.set(day, []));

  SCHEDULE_DATA.clases.forEach((dayData) => {
    const blocks: FlattenedBlock[] = dayData.bloques.map((b, idx) => ({
      ...b,
      dia: dayData.dia,
      id: `${dayData.dia}-${b.codigo}-${b.seccion}-${b.inicio}-${idx}`,
    }));
    dayMap.set(dayData.dia, blocks);
  });

  const hasFilters = modality !== 'ALL' || section !== 'ALL' || roomFilter !== null;

  return (
    <section id="horario" aria-label="Malla de Horarios Semanal" className="space-y-4">
      {/* Section Header + View Switch + Room Legend */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#e6f1ff]">
            Malla de Horarios Semanal
          </h2>
          <p className="text-sm text-[#9db4d0]">
            Distribución cronológica de lunes a viernes · Haz clic en cualquier bloque para inspeccionar detalles
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex border border-[#00f3ff]/25 bg-[#0e111d] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-[#00f3ff]/20 text-[#00f3ff]'
                  : 'text-[#9db4d0] hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cuadrícula Táctica</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'compact'
                  ? 'bg-[#00f3ff]/20 text-[#00f3ff]'
                  : 'text-[#9db4d0] hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lista por Día</span>
            </button>
          </div>
        </div>
      </div>

      {/* Room Color Legend (Interactive click to filter) */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/10 py-2.5 text-xs text-[#9db4d0]">
        <span className="font-semibold text-[#e6f1ff]">Código de salas:</span>
        {Object.values(ROOM_STYLES).map((room) => {
          const isActive = roomFilter === room.id;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onFilterByRoom(room.id)}
              className={`inline-flex items-center gap-2 py-1 px-1.5 transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                roomFilter && !isActive ? 'opacity-45 hover:opacity-85' : 'opacity-100'
              }`}
            >
              <span
                className="h-2.5 w-2.5 inline-block shrink-0"
                style={{
                  backgroundColor: room.hex,
                  boxShadow: `0 0 8px ${room.hex}`,
                }}
                aria-hidden="true"
              />
              <span className={isActive ? 'text-white font-bold underline underline-offset-4' : ''}>
                {room.id}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Grid / List Viewport */}
      {viewMode === 'grid' ? (
        <div className="hud-panel hud-chamfer overflow-x-auto p-3 sm:p-5">
          <div className="min-w-[880px]">
            {/* Day Column Headers */}
            <div className="grid grid-cols-[64px_repeat(5,minmax(0,1fr))] gap-2.5 pb-3 border-b border-[#00f3ff]/20">
              <div className="font-mono-hud text-xs text-[#7e96b5] flex items-center justify-center">
                HORA
              </div>
              {WEEK_DAYS.map((day) => {
                const blocks = dayMap.get(day) ?? [];
                const activeDayMods = blocks
                  .filter((b) => matchesFilter(b, modality, section, roomFilter))
                  .reduce((acc, b) => acc + b.modulos, 0);
                const totalDayMods = blocks.reduce((acc, b) => acc + b.modulos, 0);

                return (
                  <div
                    key={day}
                    className="flex items-baseline justify-between px-2.5 py-1.5 bg-[#121625] border border-white/10"
                  >
                    <span className="font-display text-sm font-bold tracking-wide text-[#e6f1ff]">
                      {day}
                    </span>
                    <span className="font-mono-hud text-xs text-[#8aa4c4]">
                      {hasFilters ? `${activeDayMods}/${totalDayMods}` : `${totalDayMods} mód.`}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Proportional Time Canvas */}
            <div className="relative mt-3 grid grid-cols-[64px_repeat(5,minmax(0,1fr))] gap-2.5 h-[680px]">
              {/* Left Hour Axis */}
              <div className="relative h-full">
                {HOUR_MARKS.map((hour) => {
                  const topPct = ((hour * 60 - GRID_START_MIN) / TOTAL_GRID_MIN) * 100;
                  return (
                    <div
                      key={hour}
                      className="absolute left-0 right-0 flex items-center justify-center -translate-y-1/2"
                      style={{ top: `${topPct}%` }}
                    >
                      <span className="font-mono-hud text-[11px] text-[#7e96b5]">
                        {hour.toString().padStart(2, '0')}:00
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 5 Day Columns */}
              {WEEK_DAYS.map((day) => {
                const blocks = dayMap.get(day) ?? [];

                return (
                  <div
                    key={day}
                    className="relative h-full bg-[#0b0d17]/75 border border-white/[0.06]"
                  >
                    {/* Horizontal Hourly Reference Lines */}
                    {HOUR_MARKS.map((hour) => {
                      const topPct = ((hour * 60 - GRID_START_MIN) / TOTAL_GRID_MIN) * 100;
                      return (
                        <div
                          key={hour}
                          className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-white/[0.06]"
                          style={{ top: `${topPct}%` }}
                        />
                      );
                    })}

                    {/* Empty Day State (Viernes) */}
                    {blocks.length === 0 && (
                      <div className="flex h-full flex-col items-center justify-center px-3 text-center">
                        <Calendar
                          className="h-6 w-6 text-[#00f3ff]/30 mb-2"
                          aria-hidden="true"
                        />
                        <span className="font-display text-xs font-semibold text-[#7e96b5]">
                          Sin carga asignada
                        </span>
                        <span className="mt-1 text-xs text-[#647a96]">
                          Jornada libre para preparación y laboratorio
                        </span>
                      </div>
                    )}

                    {/* Class Blocks */}
                    {blocks.map((block) => {
                      const startMin = timeToMinutes(block.inicio);
                      const endMin = timeToMinutes(block.fin);
                      const topPct = ((startMin - GRID_START_MIN) / TOTAL_GRID_MIN) * 100;
                      const heightPct = ((endMin - startMin) / TOTAL_GRID_MIN) * 100;
                      const style = getRoomStyle(block.sala);
                      const matched = matchesFilter(block, modality, section, roomFilter);
                      const isSelected = selectedBlock?.id === block.id;

                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => onSelectBlock(isSelected ? null : block)}
                          style={{
                            top: `${topPct}%`,
                            height: `${heightPct}%`,
                            boxShadow: matched ? style.glowStyle : undefined,
                          }}
                          className={`hud-card-interactive hud-chamfer-sm absolute left-1 right-1 flex flex-col justify-between p-2 text-left border cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-[#00f3ff] ${
                            style.bgClass
                          } ${style.borderClass} ${
                            !matched ? 'opacity-20 grayscale-[65%]' : 'opacity-100'
                          } ${isSelected ? 'ring-2 ring-white/80 z-10' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className={`font-mono-hud text-[11px] font-bold tracking-tight ${style.textClass}`}
                            >
                              {block.codigo} · {block.seccion}
                            </span>
                            <span className="font-mono-hud text-[10px] text-[#e6f1ff]/80 shrink-0">
                              {block.modulos}m
                            </span>
                          </div>

                          <div className="my-auto py-0.5">
                            <p className="text-xs font-bold leading-tight text-[#f0f6ff] line-clamp-2">
                              {block.nombre}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-1 text-[10px] font-mono-hud text-[#c0d2ea]">
                            <span className="truncate">{block.sala}</span>
                            <span className="shrink-0">
                              {block.inicio}–{block.fin}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Compact Day-by-Day Card List View */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {WEEK_DAYS.map((day) => {
            const blocks = (dayMap.get(day) ?? []).filter((b) =>
              matchesFilter(b, modality, section, roomFilter),
            );
            const totalMods = blocks.reduce((acc, b) => acc + b.modulos, 0);

            return (
              <div key={day} className="hud-panel hud-chamfer flex flex-col p-4">
                <div className="flex items-baseline justify-between border-b border-white/10 pb-2.5 mb-3">
                  <h3 className="font-display text-base font-bold text-[#e6f1ff]">{day}</h3>
                  <span className="font-mono-hud text-xs text-[#00f3ff]">
                    {totalMods} mód. · {formatModulesToHoursLabel(totalMods)}
                  </span>
                </div>

                {blocks.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center py-8 text-center text-xs text-[#7e96b5]">
                    <Calendar className="h-5 w-5 mb-2 opacity-40" aria-hidden="true" />
                    <span>Sin bloques visibles con el filtro actual</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {blocks.map((block) => {
                      const style = getRoomStyle(block.sala);
                      const isSelected = selectedBlock?.id === block.id;
                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => onSelectBlock(isSelected ? null : block)}
                          className={`hud-card-interactive hud-chamfer-sm w-full border p-3 text-left cursor-pointer ${
                            style.bgClass
                          } ${style.borderClass} ${
                            isSelected ? 'ring-2 ring-white/80' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-mono-hud">
                            <span className={`font-bold ${style.textClass}`}>
                              {block.codigo} · {block.seccion}
                            </span>
                            <span className="text-[#c0d2ea]">
                              {block.inicio}–{block.fin}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-white leading-snug">
                            {block.nombre}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-xs text-[#9db4d0]">
                            <span>{block.sala}</span>
                            <span className="font-mono-hud">
                              {block.modulos} mód. ({formatModulesToHoursLabel(block.modulos)})
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Block Tactical Inspector */}
      {selectedBlock && (
        <div
          role="region"
          aria-label="Detalle del bloque seleccionado"
          className="hud-panel hud-chamfer border-[#00f3ff]/45 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-hud text-[#9db4d0]">
                <span className="text-[#00f3ff] font-bold">{selectedBlock.dia}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedBlock.inicio} – {selectedBlock.fin}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedBlock.codigo}</span>
                <span aria-hidden="true">·</span>
                <span>Sección {selectedBlock.seccion}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                {selectedBlock.nombre}
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-[#c0d2ea]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#00f3ff]" aria-hidden="true" />
                  <span>{selectedBlock.sala}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {selectedBlock.tipo === 'Online' ? (
                    <Monitor className="h-4 w-4 text-[#ff3377]" aria-hidden="true" />
                  ) : (
                    <Cpu className="h-4 w-4 text-[#00ffaa]" aria-hidden="true" />
                  )}
                  <span>Modalidad {selectedBlock.tipo}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-hud">
                  <Clock className="h-4 w-4 text-[#ffaa00]" aria-hidden="true" />
                  <span>
                    {selectedBlock.modulos} módulos ({formatModulesToHoursLabel(selectedBlock.modulos)})
                  </span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const targetSection: SectionFilter =
                    selectedBlock.codigo === 'DOY0101' || selectedBlock.codigo === 'CCY0011'
                      ? selectedBlock.codigo
                      : (selectedBlock.seccion as SectionFilter);
                  onFilterBySection(targetSection);
                }}
                className="hud-chamfer-sm flex items-center gap-1.5 border border-[#00f3ff]/50 bg-[#00f3ff]/15 px-3.5 py-2 text-xs font-semibold text-[#00f3ff] hover:bg-[#00f3ff]/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Filtrar {selectedBlock.seccion === 'ONLINE' ? selectedBlock.codigo : selectedBlock.seccion}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectBlock(null)}
                aria-label="Cerrar detalle"
                className="flex items-center gap-1 border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-[#9db4d0] hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cerrar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
