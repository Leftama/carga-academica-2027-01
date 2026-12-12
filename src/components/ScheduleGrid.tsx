import React, { useRef, useState } from 'react';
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
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  RotateCcw,
} from 'lucide-react';
import {
  WEEK_DAYS,
  FlattenedBlock,
  ModalityFilter,
  SectionFilter,
  matchesFilter,
  getSectionStyle,
  getDistinctSectionStyles,
  timeToMinutes,
  minutesToTime,
  formatModulesToHoursLabel,
  getSectionKey,
} from '../data/scheduleData';

interface ScheduleGridProps {
  blocks: FlattenedBlock[];
  modality: ModalityFilter;
  section: SectionFilter;
  roomFilter: string | null;
  selectedBlock: FlattenedBlock | null;
  isModified: boolean;
  onSelectBlock: (block: FlattenedBlock | null) => void;
  onFilterBySection: (section: SectionFilter) => void;
  onFilterByRoom: (room: string) => void;
  onMoveBlock: (id: string, targetDay: string, newStart: string, newEnd: string) => void;
  onOpenCreateModal: (initialDay?: string, initialStart?: string) => void;
  onOpenEditBlock: (block: FlattenedBlock) => void;
  onDeleteBlock: (id: string) => void;
  onRestoreDefaultSchedule: () => void;
}

const GRID_START_MIN = 8 * 60; // 08:00
const GRID_END_MIN = 21 * 60 + 30; // 21:30
const TOTAL_GRID_MIN = GRID_END_MIN - GRID_START_MIN; // 810 mins
const HOUR_MARKS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

interface DragMeta {
  blockId: string;
  durationMin: number;
  grabOffsetMin: number;
}

interface DropPreview {
  dia: string;
  startMin: number;
  endMin: number;
}

export const ScheduleGrid: React.FC<ScheduleGridProps> = ({
  blocks,
  modality,
  section,
  roomFilter,
  selectedBlock,
  isModified,
  onSelectBlock,
  onFilterBySection,
  onFilterByRoom,
  onMoveBlock,
  onOpenCreateModal,
  onOpenEditBlock,
  onDeleteBlock,
  onRestoreDefaultSchedule,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');
  const [dragMeta, setDragMeta] = useState<DragMeta | null>(null);
  const [dropPreview, setDropPreview] = useState<DropPreview | null>(null);
  const [compactDragDay, setCompactDragDay] = useState<string | null>(null);
  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const dayMap = new Map<string, FlattenedBlock[]>();
  WEEK_DAYS.forEach((day) => dayMap.set(day, []));

  blocks.forEach((b) => {
    const list = dayMap.get(b.dia);
    if (list) {
      list.push(b);
    }
  });

  // Sort each day's blocks by start time
  dayMap.forEach((list) => {
    list.sort((a, b) => timeToMinutes(a.inicio) - timeToMinutes(b.inicio));
  });

  const distinctSectionStyles = getDistinctSectionStyles(blocks);
  const hasFilters = modality !== 'ALL' || section !== 'ALL' || roomFilter !== null;

  const handleDragStartBlock = (
    e: React.DragEvent<HTMLElement>,
    block: FlattenedBlock,
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const startMin = timeToMinutes(block.inicio);
    const endMin = timeToMinutes(block.fin);
    const durationMin = Math.max(30, endMin - startMin);
    const clickRatio = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.2;
    const grabOffsetMin = Math.max(0, Math.min(durationMin, clickRatio * durationMin));

    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', block.id);
    setDragMeta({ blockId: block.id, durationMin, grabOffsetMin });
  };

  const computeDropSlot = (
    clientY: number,
    colEl: HTMLDivElement,
    meta: DragMeta,
  ): { startMin: number; endMin: number } => {
    const rect = colEl.getBoundingClientRect();
    const relY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const pointerMin = GRID_START_MIN + (relY / rect.height) * TOTAL_GRID_MIN;
    const rawStart = pointerMin - meta.grabOffsetMin;
    // Snap to 5-minute increments
    const snapped = Math.round(rawStart / 5) * 5;
    const clampedStart = Math.max(
      GRID_START_MIN,
      Math.min(GRID_END_MIN - meta.durationMin, snapped),
    );
    return {
      startMin: clampedStart,
      endMin: clampedStart + meta.durationMin,
    };
  };

  const handleDragOverColumn = (e: React.DragEvent<HTMLDivElement>, dia: string) => {
    if (!dragMeta) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const colEl = columnRefs.current[dia];
    if (!colEl) return;
    const slot = computeDropSlot(e.clientY, colEl, dragMeta);
    setDropPreview({ dia, ...slot });
  };

  const handleDropColumn = (e: React.DragEvent<HTMLDivElement>, dia: string) => {
    e.preventDefault();
    const blockId = dragMeta?.blockId || e.dataTransfer.getData('text/plain');
    const colEl = columnRefs.current[dia];
    if (blockId && dragMeta && colEl) {
      const slot = computeDropSlot(e.clientY, colEl, dragMeta);
      onMoveBlock(
        blockId,
        dia,
        minutesToTime(slot.startMin),
        minutesToTime(slot.endMin),
      );
    }
    setDragMeta(null);
    setDropPreview(null);
  };

  const handleDragEnd = () => {
    setDragMeta(null);
    setDropPreview(null);
    setCompactDragDay(null);
  };

  const handleDoubleClickColumn = (e: React.MouseEvent<HTMLDivElement>, dia: string) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const colEl = columnRefs.current[dia];
    if (!colEl) {
      onOpenCreateModal(dia);
      return;
    }
    const rect = colEl.getBoundingClientRect();
    const relY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    const rawMin = GRID_START_MIN + (relY / rect.height) * TOTAL_GRID_MIN;
    const snapped = Math.round(rawMin / 15) * 15;
    const clamped = Math.max(GRID_START_MIN, Math.min(20 * 60, snapped));
    onOpenCreateModal(dia, minutesToTime(clamped));
  };

  return (
    <section id="horario" aria-label="Malla de Horarios Semanal" className="space-y-4">
      {/* Section Header + Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#e6f1ff]">
            Malla de Horarios Semanal
          </h2>
          <p className="text-sm text-[#9db4d0]">
            Arrastra cualquier bloque por el tablero para cambiar su día u horario · Doble clic en un espacio libre para crear
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => onOpenCreateModal()}
            className="hud-chamfer-sm flex items-center gap-1.5 border border-[#00f3ff]/70 bg-[#00f3ff]/15 px-3.5 py-2 text-xs font-bold tracking-wide text-[#00f3ff] hover:bg-[#00f3ff]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Agregar Asignatura / Bloque</span>
          </button>

          {isModified && (
            <button
              type="button"
              onClick={onRestoreDefaultSchedule}
              title="Restaurar horario original 2027"
              className="flex items-center gap-1.5 border border-[#ffaa00]/45 bg-[#ffaa00]/10 px-3 py-2 text-xs font-semibold text-[#ffaa00] hover:bg-[#ffaa00]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restaurar Base 2027</span>
            </button>
          )}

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
              <span>Tablero</span>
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

      {/* Section / Course Neon Color Legend (Interactive click to filter) */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-white/10 py-2.5 text-xs text-[#9db4d0]">
        <span className="font-semibold text-[#e6f1ff]">Código neón por sección / asignatura:</span>
        {distinctSectionStyles.map((secStyle) => {
          const isActive = section.toUpperCase() === secStyle.key;
          return (
            <button
              key={secStyle.key}
              type="button"
              onClick={() => onFilterBySection(isActive ? 'ALL' : secStyle.key)}
              className={`inline-flex items-center gap-2 py-1 px-1.5 transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                section !== 'ALL' && !isActive ? 'opacity-40 hover:opacity-85' : 'opacity-100'
              }`}
            >
              <span
                className="h-2.5 w-2.5 inline-block shrink-0"
                style={{
                  backgroundColor: secStyle.hex,
                  boxShadow: `0 0 10px ${secStyle.hex}`,
                }}
                aria-hidden="true"
              />
              <span
                className={isActive ? 'font-bold underline underline-offset-4' : ''}
                style={{ color: isActive ? secStyle.textHex : undefined }}
              >
                {secStyle.label}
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
                const dayBlocks = dayMap.get(day) ?? [];
                const activeDayMods = dayBlocks
                  .filter((b) => matchesFilter(b, modality, section, roomFilter))
                  .reduce((acc, b) => acc + b.modulos, 0);
                const totalDayMods = dayBlocks.reduce((acc, b) => acc + b.modulos, 0);

                return (
                  <div
                    key={day}
                    className="flex items-center justify-between px-2.5 py-1.5 bg-[#121625] border border-white/10"
                  >
                    <span className="font-display text-sm font-bold tracking-wide text-[#e6f1ff]">
                      {day}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-hud text-xs text-[#8aa4c4]">
                        {hasFilters ? `${activeDayMods}/${totalDayMods}` : `${totalDayMods} mód.`}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCreateModal(day)}
                        title={`Agregar bloque en ${day}`}
                        className="flex h-5 w-5 items-center justify-center border border-[#00f3ff]/35 text-[#00f3ff] hover:bg-[#00f3ff]/20 transition-colors cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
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
                const dayBlocks = dayMap.get(day) ?? [];
                const isDropTarget = dropPreview?.dia === day;

                return (
                  <div
                    key={day}
                    ref={(el) => {
                      columnRefs.current[day] = el;
                    }}
                    onDragOver={(e) => handleDragOverColumn(e, day)}
                    onDrop={(e) => handleDropColumn(e, day)}
                    onDoubleClick={(e) => handleDoubleClickColumn(e, day)}
                    className={`relative h-full border transition-colors ${
                      isDropTarget
                        ? 'bg-[#00f3ff]/[0.05] border-[#00f3ff]/55'
                        : 'bg-[#0b0d17]/75 border-white/[0.06]'
                    }`}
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

                    {/* Drop Ghost Preview */}
                    {isDropTarget && dropPreview && (
                      <div
                        style={{
                          top: `${((dropPreview.startMin - GRID_START_MIN) / TOTAL_GRID_MIN) * 100}%`,
                          height: `${((dropPreview.endMin - dropPreview.startMin) / TOTAL_GRID_MIN) * 100}%`,
                        }}
                        className="pointer-events-none absolute left-1 right-1 z-20 border-2 border-dashed border-[#00f3ff] bg-[#00f3ff]/15 flex items-center justify-center"
                      >
                        <span className="font-mono-hud text-xs font-bold text-[#00f3ff] bg-[#0a0a10]/90 px-2 py-0.5">
                          {minutesToTime(dropPreview.startMin)} – {minutesToTime(dropPreview.endMin)}
                        </span>
                      </div>
                    )}

                    {/* Empty Day State */}
                    {dayBlocks.length === 0 && !isDropTarget && (
                      <div className="flex h-full flex-col items-center justify-center px-3 text-center">
                        <Calendar
                          className="h-6 w-6 text-[#00f3ff]/30 mb-2"
                          aria-hidden="true"
                        />
                        <span className="font-display text-xs font-semibold text-[#7e96b5]">
                          Sin carga asignada
                        </span>
                        <span className="mt-1 text-xs text-[#647a96]">
                          Arrastra un bloque aquí o doble clic para agregar
                        </span>
                      </div>
                    )}

                    {/* Draggable Class Blocks */}
                    {dayBlocks.map((block) => {
                      const startMin = timeToMinutes(block.inicio);
                      const endMin = timeToMinutes(block.fin);
                      const topPct = ((startMin - GRID_START_MIN) / TOTAL_GRID_MIN) * 100;
                      const heightPct = Math.max(
                        5,
                        ((endMin - startMin) / TOTAL_GRID_MIN) * 100,
                      );
                      const secStyle = getSectionStyle(block);
                      const matched = matchesFilter(block, modality, section, roomFilter);
                      const isSelected = selectedBlock?.id === block.id;
                      const isDragging = dragMeta?.blockId === block.id;

                      return (
                        <button
                          key={block.id}
                          type="button"
                          draggable
                          onDragStart={(e) => handleDragStartBlock(e, block)}
                          onDragEnd={handleDragEnd}
                          onClick={() => onSelectBlock(isSelected ? null : block)}
                          style={{
                            top: `${topPct}%`,
                            height: `${heightPct}%`,
                            backgroundColor: secStyle.bgRgba,
                            borderColor: secStyle.borderRgba,
                            boxShadow: matched ? secStyle.glowStyle : undefined,
                          }}
                          className={`group hud-card-interactive hud-chamfer-sm absolute left-1 right-1 flex flex-col justify-between p-2 text-left border cursor-grab active:cursor-grabbing overflow-hidden hover:brightness-125 focus-visible:outline-2 focus-visible:outline-[#00f3ff] ${
                            !matched ? 'opacity-20 grayscale-[65%]' : 'opacity-100'
                          } ${isSelected ? 'ring-2 ring-white/85 z-10' : ''} ${
                            isDragging ? 'opacity-40' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className="flex items-center gap-1 font-mono-hud text-[11px] font-bold tracking-tight"
                              style={{ color: secStyle.textHex }}
                            >
                              <GripVertical
                                className="h-3 w-3 opacity-55 group-hover:opacity-100 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {block.codigo} · {block.seccion}
                              </span>
                            </span>
                            <span className="font-mono-hud text-[10px] text-[#e6f1ff]/85 shrink-0">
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
        /* Compact Day-by-Day Card List View (supports drag between days) */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {WEEK_DAYS.map((day) => {
            const dayBlocks = (dayMap.get(day) ?? []).filter((b) =>
              matchesFilter(b, modality, section, roomFilter),
            );
            const totalMods = dayBlocks.reduce((acc, b) => acc + b.modulos, 0);

            return (
              <div
                key={day}
                onDragOver={(e) => {
                  if (dragMeta) {
                    e.preventDefault();
                    setCompactDragDay(day);
                  }
                }}
                onDragLeave={() => setCompactDragDay((prev) => (prev === day ? null : prev))}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = dragMeta?.blockId || e.dataTransfer.getData('text/plain');
                  const sourceBlock = blocks.find((b) => b.id === id);
                  if (sourceBlock) {
                    onMoveBlock(sourceBlock.id, day, sourceBlock.inicio, sourceBlock.fin);
                  }
                  setDragMeta(null);
                  setCompactDragDay(null);
                }}
                className={`hud-panel hud-chamfer flex flex-col p-4 transition-colors ${
                  compactDragDay === day ? 'border-[#00f3ff] bg-[#00f3ff]/[0.06]' : ''
                }`}
              >
                <div className="flex items-baseline justify-between border-b border-white/10 pb-2.5 mb-3">
                  <h3 className="font-display text-base font-bold text-[#e6f1ff]">{day}</h3>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-hud text-xs text-[#00f3ff]">
                      {totalMods} mód.
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCreateModal(day)}
                      title={`Agregar en ${day}`}
                      className="flex h-5 w-5 items-center justify-center border border-[#00f3ff]/35 text-[#00f3ff] hover:bg-[#00f3ff]/20 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {dayBlocks.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center py-8 text-center text-xs text-[#7e96b5]">
                    <Calendar className="h-5 w-5 mb-2 opacity-40" aria-hidden="true" />
                    <span>Sin bloques · Arrastra aquí para mover</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {dayBlocks.map((block) => {
                      const secStyle = getSectionStyle(block);
                      const isSelected = selectedBlock?.id === block.id;
                      return (
                        <button
                          key={block.id}
                          type="button"
                          draggable
                          onDragStart={(e) => handleDragStartBlock(e, block)}
                          onDragEnd={handleDragEnd}
                          onClick={() => onSelectBlock(isSelected ? null : block)}
                          style={{
                            backgroundColor: secStyle.bgRgba,
                            borderColor: secStyle.borderRgba,
                            boxShadow: secStyle.glowStyle,
                          }}
                          className={`hud-card-interactive hud-chamfer-sm w-full border p-3 text-left cursor-grab active:cursor-grabbing hover:brightness-125 ${
                            isSelected ? 'ring-2 ring-white/85' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-mono-hud">
                            <span className="font-bold" style={{ color: secStyle.textHex }}>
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

      {/* Selected Block Tactical Inspector with Edit / Move / Delete */}
      {selectedBlock && (
        <div
          role="region"
          aria-label="Detalle del bloque seleccionado"
          className="hud-panel hud-chamfer border-[#00f3ff]/45 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenEditBlock(selectedBlock)}
                className="hud-chamfer-sm flex items-center gap-1.5 border border-[#ffaa00]/60 bg-[#ffaa00]/15 px-3.5 py-2 text-xs font-semibold text-[#ffaa00] hover:bg-[#ffaa00]/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Editar Bloque</span>
              </button>

              <button
                type="button"
                onClick={() => onFilterBySection(getSectionKey(selectedBlock))}
                className="hud-chamfer-sm flex items-center gap-1.5 border border-[#00f3ff]/50 bg-[#00f3ff]/15 px-3.5 py-2 text-xs font-semibold text-[#00f3ff] hover:bg-[#00f3ff]/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Filtrar {getSectionKey(selectedBlock)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteBlock(selectedBlock.id)}
                className="flex items-center gap-1.5 border border-[#ff0055]/50 bg-[#ff0055]/10 px-3.5 py-2 text-xs font-semibold text-[#ff4d88] hover:bg-[#ff0055]/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Eliminar</span>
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
