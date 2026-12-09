import React from 'react';
import {
  FlattenedBlock,
  SectionFilter,
  formatModulesToHoursLabel,
  getRoomStyle,
} from '../data/scheduleData';

interface CourseSummaryTableProps {
  allBlocks: FlattenedBlock[];
  activeSection: SectionFilter;
  onSelectSection: (section: SectionFilter) => void;
}

interface SectionRow {
  key: SectionFilter;
  codigo: string;
  seccion: string;
  nombre: string;
  modalidad: string;
  salas: string;
  dias: string;
  modulos: number;
  horas: string;
  primaryRoom: string;
}

export const CourseSummaryTable: React.FC<CourseSummaryTableProps> = ({
  allBlocks,
  activeSection,
  onSelectSection,
}) => {
  const map = new Map<string, FlattenedBlock[]>();

  allBlocks.forEach((b) => {
    const key = b.codigo === 'DOY0101' || b.codigo === 'CCY0011' ? b.codigo : b.seccion;
    const list = map.get(key) ?? [];
    list.push(b);
    map.set(key, list);
  });

  const rows: SectionRow[] = Array.from(map.entries()).map(([key, blocks]) => {
    const first = blocks[0];
    const modulos = blocks.reduce((acc, b) => acc + b.modulos, 0);
    const salas = Array.from(new Set(blocks.map((b) => b.sala))).join(' / ');
    const dias = Array.from(new Set(blocks.map((b) => b.dia.slice(0, 3)))).join(', ');
    return {
      key: key as SectionFilter,
      codigo: first.codigo,
      seccion: first.seccion,
      nombre: first.nombre,
      modalidad: first.tipo,
      salas,
      dias,
      modulos,
      horas: formatModulesToHoursLabel(modulos),
      primaryRoom: first.sala,
    };
  });

  return (
    <section id="resumen" aria-label="Resumen de Asignaturas y Secciones" className="space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wide text-[#e6f1ff]">
            Registro de Secciones y Asignaturas
          </h2>
          <p className="text-sm text-[#9db4d0]">
            Haz clic en cualquier fila para aislar esa sección en el horario semanal
          </p>
        </div>
        <span className="font-mono-hud text-xs text-[#88a0bd]">
          {rows.length} grupos activos · Periodo 2027-01
        </span>
      </div>

      <div className="hud-panel hud-chamfer overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#00f3ff]/20 bg-[#121625] text-xs font-semibold text-[#9db4d0]">
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Sección</th>
              <th className="px-4 py-3">Asignatura</th>
              <th className="px-4 py-3">Modalidad</th>
              <th className="px-4 py-3">Salas</th>
              <th className="px-4 py-3">Días</th>
              <th className="px-4 py-3 text-right">Módulos</th>
              <th className="px-4 py-3 text-right">Horas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {rows.map((row) => {
              const roomStyle = getRoomStyle(row.primaryRoom);
              const isSelected = activeSection === row.key;
              return (
                <tr
                  key={row.key}
                  onClick={() => onSelectSection(isSelected ? 'ALL' : row.key)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#00f3ff]/12 text-white'
                      : 'hover:bg-white/[0.04] text-[#d6e4f5]'
                  }`}
                >
                  <td className="px-4 py-2.5 font-mono-hud font-bold text-[#00f3ff]">
                    {row.codigo}
                  </td>
                  <td className="px-4 py-2.5 font-mono-hud">{row.seccion}</td>
                  <td className="px-4 py-2.5 font-semibold text-white">{row.nombre}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={
                        row.modalidad === 'Online' ? 'text-[#ff3377]' : 'text-[#00ffaa]'
                      }
                    >
                      {row.modalidad}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono-hud text-xs" style={{ color: roomStyle.hex }}>
                    {row.salas}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-[#9db4d0]">{row.dias}</td>
                  <td className="px-4 py-2.5 text-right font-mono-hud font-bold">
                    {row.modulos}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-hud text-[#9db4d0]">
                    {row.horas}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
