import React, { useState } from 'react';
import { GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  FlattenedBlock,
  SectionFilter,
  formatModulesToHoursLabel,
  getRoomStyle,
  getSectionStyle,
  getSectionKey,
} from '../data/scheduleData';

interface CourseSummaryTableProps {
  allBlocks: FlattenedBlock[];
  sectionOrder: string[];
  activeSection: SectionFilter;
  onSelectSection: (section: SectionFilter) => void;
  onReorderSections: (nextOrder: string[]) => void;
  onEditSection: (sectionKey: string, sample: FlattenedBlock, blockCount: number) => void;
  onDeleteSection: (sectionKey: string) => void;
  onAddNew: () => void;
}

interface SectionRow {
  key: string;
  codigo: string;
  seccion: string;
  nombre: string;
  modalidad: string;
  salas: string;
  dias: string;
  modulos: number;
  horas: string;
  primaryRoom: string;
  sample: FlattenedBlock;
  blockCount: number;
}

export const CourseSummaryTable: React.FC<CourseSummaryTableProps> = ({
  allBlocks,
  sectionOrder,
  activeSection,
  onSelectSection,
  onReorderSections,
  onEditSection,
  onDeleteSection,
  onAddNew,
}) => {
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  const map = new Map<string, FlattenedBlock[]>();

  allBlocks.forEach((b) => {
    const key = getSectionKey(b);
    const list = map.get(key) ?? [];
    list.push(b);
    map.set(key, list);
  });

  const orderedKeys = [
    ...sectionOrder.filter((k) => map.has(k)),
    ...Array.from(map.keys()).filter((k) => !sectionOrder.includes(k)),
  ];

  const rows: SectionRow[] = orderedKeys.map((key) => {
    const blocks = map.get(key)!;
    const first = blocks[0];
    const modulos = blocks.reduce((acc, b) => acc + b.modulos, 0);
    const salas = Array.from(new Set(blocks.map((b) => b.sala))).join(' / ');
    const dias = Array.from(new Set(blocks.map((b) => b.dia.slice(0, 3)))).join(', ');
    return {
      key,
      codigo: first.codigo,
      seccion: first.seccion,
      nombre: first.nombre,
      modalidad: first.tipo,
      salas,
      dias,
      modulos,
      horas: formatModulesToHoursLabel(modulos),
      primaryRoom: first.sala,
      sample: first,
      blockCount: blocks.length,
    };
  });

  const handleDropRow = (targetKey: string) => {
    if (!draggedKey || draggedKey === targetKey) {
      setDraggedKey(null);
      setDragOverKey(null);
      return;
    }
    const next = [...orderedKeys];
    const fromIdx = next.indexOf(draggedKey);
    const toIdx = next.indexOf(targetKey);
    if (fromIdx !== -1 && toIdx !== -1) {
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      onReorderSections(next);
    }
    setDraggedKey(null);
    setDragOverKey(null);
  };

  return (
    <section id="resumen" aria-label="Resumen de Asignaturas y Secciones" className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wide text-[#e6f1ff]">
            Registro de Secciones y Asignaturas
          </h2>
          <p className="text-sm text-[#9db4d0]">
            Arrastra filas para reordenar · Edita, elimina o agrega nuevas asignaturas y secciones
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-hud text-xs text-[#88a0bd]">
            {rows.length} grupos activos
          </span>
          <button
            type="button"
            onClick={onAddNew}
            className="hud-chamfer-sm flex items-center gap-1.5 border border-[#00f3ff]/65 bg-[#00f3ff]/15 px-3.5 py-2 text-xs font-bold text-[#00f3ff] hover:bg-[#00f3ff]/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nueva Asignatura / Sección</span>
          </button>
        </div>
      </div>

      <div className="hud-panel hud-chamfer overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#00f3ff]/20 bg-[#121625] text-xs font-semibold text-[#9db4d0]">
              <th className="w-9 px-3 py-3" aria-label="Orden" />
              <th className="px-3 py-3">Código</th>
              <th className="px-3 py-3">Sección</th>
              <th className="px-3 py-3">Asignatura</th>
              <th className="px-3 py-3">Modalidad</th>
              <th className="px-3 py-3">Salas</th>
              <th className="px-3 py-3">Días</th>
              <th className="px-3 py-3 text-right">Módulos</th>
              <th className="px-3 py-3 text-right">Hrs Cron. (Aula)</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-sm text-[#88a0bd]">
                  No hay asignaturas registradas. Agrega una nueva asignatura o restaura el horario base.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const roomStyle = getRoomStyle(row.primaryRoom);
                const secStyle = getSectionStyle(row.sample);
                const isSelected = activeSection === row.key;
                const isDragOver = dragOverKey === row.key;

                return (
                  <tr
                    key={row.key}
                    draggable
                    onDragStart={() => setDraggedKey(row.key)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (draggedKey && draggedKey !== row.key) {
                        setDragOverKey(row.key);
                      }
                    }}
                    onDragLeave={() => setDragOverKey((prev) => (prev === row.key ? null : prev))}
                    onDrop={() => handleDropRow(row.key)}
                    onDragEnd={() => {
                      setDraggedKey(null);
                      setDragOverKey(null);
                    }}
                    onClick={() => onSelectSection(isSelected ? 'ALL' : row.key)}
                    className={`cursor-pointer transition-colors ${
                      isDragOver ? 'border-t-2 border-t-[#00f3ff] bg-[#00f3ff]/10' : ''
                    } ${
                      isSelected
                        ? 'bg-[#00f3ff]/12 text-white'
                        : 'hover:bg-white/[0.04] text-[#d6e4f5]'
                    }`}
                  >
                    <td
                      className="px-3 py-2.5 text-[#6f86a6] cursor-grab active:cursor-grabbing"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <GripVertical className="h-4 w-4" aria-hidden="true" />
                    </td>
                    <td className="px-3 py-2.5 font-mono-hud font-bold" style={{ color: secStyle.textHex }}>
                      <span
                        className="mr-2 inline-block h-2.5 w-2.5 align-middle"
                        style={{
                          backgroundColor: secStyle.hex,
                          boxShadow: `0 0 8px ${secStyle.hex}`,
                        }}
                        aria-hidden="true"
                      />
                      {row.codigo}
                    </td>
                    <td className="px-3 py-2.5 font-mono-hud" style={{ color: secStyle.textHex }}>
                      {row.seccion}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-white">{row.nombre}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={
                          row.modalidad === 'Online' ? 'text-[#ff3377]' : 'text-[#00ffaa]'
                        }
                      >
                        {row.modalidad}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono-hud text-xs" style={{ color: roomStyle.hex }}>
                      {row.salas}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#9db4d0]">{row.dias}</td>
                    <td className="px-3 py-2.5 text-right font-mono-hud font-bold">
                      {row.modulos}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-hud text-[#9db4d0]">
                      <span className="text-white font-semibold">{row.modulos} hrs</span>{' '}
                      <span className="text-[11px] opacity-75">({row.horas})</span>
                    </td>
                    <td
                      className="px-4 py-2.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditSection(row.key, row.sample, row.blockCount)}
                          aria-label={`Editar sección ${row.key}`}
                          title="Editar asignatura o sección"
                          className="flex h-7 w-7 items-center justify-center border border-white/15 bg-[#121625] text-[#ffaa00] hover:border-[#ffaa00]/60 hover:bg-[#ffaa00]/15 transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSection(row.key)}
                          aria-label={`Eliminar sección ${row.key}`}
                          title="Eliminar toda la sección"
                          className="flex h-7 w-7 items-center justify-center border border-white/15 bg-[#121625] text-[#ff4d88] hover:border-[#ff0055]/60 hover:bg-[#ff0055]/15 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
