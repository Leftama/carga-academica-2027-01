import React, { useState } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import {
  FlattenedBlock,
  ModalityType,
  WEEK_DAYS,
  computeSuggestedEndTime,
  timeToMinutes,
} from '../data/scheduleData';

export type ModalMode =
  | { type: 'create'; initialDay?: string; initialStart?: string }
  | { type: 'edit-block'; block: FlattenedBlock }
  | {
      type: 'edit-section';
      sectionKey: string;
      sample: FlattenedBlock;
      blockCount: number;
    };

interface ScheduleBlockModalProps {
  mode: ModalMode;
  existingRooms: string[];
  onClose: () => void;
  onCreateBlock: (data: Omit<FlattenedBlock, 'id'>) => void;
  onUpdateBlock: (
    id: string,
    data: Omit<FlattenedBlock, 'id'>,
    applyMetaToSection: boolean,
  ) => void;
  onUpdateSection: (
    oldSectionKey: string,
    updates: {
      codigo: string;
      seccion: string;
      nombre: string;
      sala: string;
      tipo: ModalityType;
    },
  ) => void;
  onDeleteBlock: (id: string) => void;
}

const KNOWN_ROOMS = [
  'PN-415 LABPC',
  'PN-644 LABPC',
  'PN-433 LABPC',
  'PN-522 LABPC',
  'ONLINE LINK',
];

export const ScheduleBlockModal: React.FC<ScheduleBlockModalProps> = ({
  mode,
  existingRooms,
  onClose,
  onCreateBlock,
  onUpdateBlock,
  onUpdateSection,
  onDeleteBlock,
}) => {
  const isCreate = mode.type === 'create';
  const isSectionEdit = mode.type === 'edit-section';
  const initialBlock =
    mode.type === 'edit-block'
      ? mode.block
      : mode.type === 'edit-section'
        ? mode.sample
        : null;

  const [dia, setDia] = useState<string>(
    mode.type === 'create' ? mode.initialDay ?? 'Viernes' : initialBlock?.dia ?? 'Lunes',
  );
  const [inicio, setInicio] = useState<string>(
    mode.type === 'create'
      ? mode.initialStart ?? '08:31'
      : initialBlock?.inicio ?? '08:31',
  );
  const [modulos, setModulos] = useState<number>(initialBlock?.modulos ?? 2);
  const [fin, setFin] = useState<string>(
    initialBlock?.fin ?? computeSuggestedEndTime(inicio, 2),
  );
  const [codigo, setCodigo] = useState<string>(initialBlock?.codigo ?? 'ISY1101');
  const [seccion, setSeccion] = useState<string>(initialBlock?.seccion ?? '005D');
  const [nombre, setNombre] = useState<string>(
    initialBlock?.nombre ?? 'Introducción a la Programación',
  );
  const [sala, setSala] = useState<string>(initialBlock?.sala ?? 'PN-415 LABPC');
  const [tipo, setTipo] = useState<ModalityType>(initialBlock?.tipo ?? 'Presencial');
  const [applyToSection, setApplyToSection] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const roomSuggestions = Array.from(new Set([...KNOWN_ROOMS, ...existingRooms]));

  const handleStartChange = (nextStart: string) => {
    setInicio(nextStart);
    if (/^\d{2}:\d{2}$/.test(nextStart)) {
      setFin(computeSuggestedEndTime(nextStart, modulos));
    }
  };

  const handleModulosChange = (nextMods: number) => {
    const clamped = Math.max(1, Math.min(8, nextMods));
    setModulos(clamped);
    if (/^\d{2}:\d{2}$/.test(inicio)) {
      setFin(computeSuggestedEndTime(inicio, clamped));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!codigo.trim() || !seccion.trim() || !nombre.trim() || !sala.trim()) {
      setErrorMsg('Completa código, sección, nombre y sala.');
      return;
    }

    if (isSectionEdit && mode.type === 'edit-section') {
      onUpdateSection(mode.sectionKey, {
        codigo: codigo.trim().toUpperCase(),
        seccion: seccion.trim().toUpperCase(),
        nombre: nombre.trim(),
        sala: sala.trim().toUpperCase(),
        tipo,
      });
      return;
    }

    if (timeToMinutes(fin) <= timeToMinutes(inicio)) {
      setErrorMsg('La hora de término debe ser posterior a la hora de inicio.');
      return;
    }

    const payload: Omit<FlattenedBlock, 'id'> = {
      dia,
      inicio,
      fin,
      modulos,
      codigo: codigo.trim().toUpperCase(),
      seccion: seccion.trim().toUpperCase(),
      nombre: nombre.trim(),
      sala: sala.trim().toUpperCase(),
      tipo,
    };

    if (isCreate) {
      onCreateBlock(payload);
    } else if (mode.type === 'edit-block') {
      onUpdateBlock(mode.block.id, payload, applyToSection);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isCreate
          ? 'Agregar asignatura o sección'
          : isSectionEdit
            ? 'Editar sección completa'
            : 'Editar bloque horario'
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="hud-panel hud-chamfer w-full max-w-xl border-[#00f3ff]/55 p-5 sm:p-6 shadow-[0_0_40px_rgba(0,243,255,0.18)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3.5">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-white">
              {isCreate
                ? 'Agregar Bloque / Asignatura'
                : isSectionEdit
                  ? `Editar Sección ${mode.sectionKey}`
                  : 'Modificar Bloque Horario'}
            </h2>
            <p className="mt-0.5 text-xs text-[#9db4d0]">
              {isSectionEdit
                ? `Los cambios se aplicarán a los ${mode.blockCount} bloques de esta sección.`
                : 'Configura la asignatura, sección, sala y horario semanal.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-[#9db4d0] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Course Code & Section */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="modal-codigo" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                Código
              </label>
              <input
                id="modal-codigo"
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="ISY1101"
                className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-3 py-1.5 font-mono-hud text-sm text-white focus:border-[#00f3ff] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="modal-seccion" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                Sección
              </label>
              <input
                id="modal-seccion"
                type="text"
                value={seccion}
                onChange={(e) => setSeccion(e.target.value)}
                placeholder="003D / ONLINE"
                className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-3 py-1.5 font-mono-hud text-sm text-white focus:border-[#00f3ff] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="modal-tipo" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                Modalidad
              </label>
              <select
                id="modal-tipo"
                value={tipo}
                onChange={(e) => {
                  const next = e.target.value as ModalityType;
                  setTipo(next);
                  if (next === 'Online') {
                    setSala('ONLINE LINK');
                  } else if (sala === 'ONLINE LINK') {
                    setSala('PN-415 LABPC');
                  }
                }}
                className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-2.5 py-1.5 text-sm text-white focus:border-[#00f3ff] focus:outline-none"
              >
                <option value="Presencial" className="bg-[#0e111d]">
                  Presencial
                </option>
                <option value="Online" className="bg-[#0e111d]">
                  Online
                </option>
              </select>
            </div>
          </div>

          {/* Course Name */}
          <div>
            <label htmlFor="modal-nombre" className="block text-xs font-semibold text-[#9db4d0] mb-1">
              Nombre de la Asignatura
            </label>
            <input
              id="modal-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Arquitectura de Software"
              className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-3 py-1.5 text-sm text-white focus:border-[#00f3ff] focus:outline-none"
            />
          </div>

          {/* Room */}
          <div>
            <label htmlFor="modal-sala" className="block text-xs font-semibold text-[#9db4d0] mb-1">
              Sala / Laboratorio
            </label>
            <input
              id="modal-sala"
              type="text"
              list="room-suggestions"
              value={sala}
              onChange={(e) => setSala(e.target.value)}
              placeholder="PN-415 LABPC"
              className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-3 py-1.5 font-mono-hud text-sm text-white focus:border-[#00f3ff] focus:outline-none"
            />
            <datalist id="room-suggestions">
              {roomSuggestions.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          {/* Time & Day Fields (shown for block create/edit) */}
          {!isSectionEdit && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-white/10 pt-3">
              <div>
                <label htmlFor="modal-dia" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                  Día
                </label>
                <select
                  id="modal-dia"
                  value={dia}
                  onChange={(e) => setDia(e.target.value)}
                  className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-2.5 py-1.5 text-sm text-white focus:border-[#00f3ff] focus:outline-none"
                >
                  {WEEK_DAYS.map((d) => (
                    <option key={d} value={d} className="bg-[#0e111d]">
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="modal-modulos" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                  Módulos
                </label>
                <input
                  id="modal-modulos"
                  type="number"
                  min={1}
                  max={8}
                  value={modulos}
                  onChange={(e) => handleModulosChange(Number(e.target.value) || 1)}
                  className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-3 py-1.5 font-mono-hud text-sm text-white focus:border-[#00f3ff] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="modal-inicio" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                  Inicio
                </label>
                <input
                  id="modal-inicio"
                  type="time"
                  value={inicio}
                  onChange={(e) => handleStartChange(e.target.value)}
                  className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-2.5 py-1.5 font-mono-hud text-sm text-white focus:border-[#00f3ff] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="modal-fin" className="block text-xs font-semibold text-[#9db4d0] mb-1">
                  Término
                </label>
                <input
                  id="modal-fin"
                  type="time"
                  value={fin}
                  onChange={(e) => setFin(e.target.value)}
                  className="w-full min-h-[38px] border border-[#00f3ff]/30 bg-[#0b0d17] px-2.5 py-1.5 font-mono-hud text-sm text-white focus:border-[#00f3ff] focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode.type === 'edit-block' && (
            <label className="flex items-center gap-2 text-xs text-[#c0d2ea] cursor-pointer">
              <input
                type="checkbox"
                checked={applyToSection}
                onChange={(e) => setApplyToSection(e.target.checked)}
                className="accent-[#00f3ff]"
              />
              <span>
                Actualizar código, nombre, sección y modalidad en todos los bloques de{' '}
                <strong className="text-[#00f3ff]">{mode.block.seccion}</strong>
              </span>
            </label>
          )}

          {errorMsg && (
            <p className="border border-[#ff0055]/50 bg-[#ff0055]/10 px-3 py-2 text-xs text-[#ff6b99]">
              {errorMsg}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            {mode.type === 'edit-block' ? (
              <button
                type="button"
                onClick={() => onDeleteBlock(mode.block.id)}
                className="flex items-center gap-1.5 border border-[#ff0055]/50 bg-[#ff0055]/10 px-3.5 py-2 text-xs font-semibold text-[#ff4d88] hover:bg-[#ff0055]/20 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Eliminar Bloque</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#9db4d0] hover:text-white transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="hud-chamfer-sm flex items-center gap-1.5 border border-[#00f3ff]/75 bg-[#00f3ff]/20 px-4 py-2 text-xs font-bold tracking-wide text-[#00f3ff] hover:bg-[#00f3ff]/30 transition-colors cursor-pointer"
              >
                {isCreate ? (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isCreate ? 'Agregar al Horario' : 'Guardar Cambios'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
