import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock3,
  Plus,
  Trash2,
  Target,
} from 'lucide-react';

export type MissionStatus = 'Pending' | 'In Progress' | 'Completed';

export interface MissionItem {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  status: MissionStatus;
}

interface MissionLogProps {
  missions: MissionItem[];
  courseOptions?: string[];
  onAddMission: (title: string, course: string, dueDate: string) => void;
  onUpdateStatus: (id: string, status: MissionStatus) => void;
  onDeleteMission: (id: string) => void;
}

const DEFAULT_COURSE_OPTIONS = ['ISY1101', 'DOY0101', 'CCY0011', 'General'];

const STATUS_CONFIG: Record<
  MissionStatus,
  { colorClass: string; borderClass: string; bgClass: string; icon: React.ReactNode }
> = {
  Pending: {
    colorClass: 'text-[#ffaa00]',
    borderClass: 'border-[#ffaa00]/50',
    bgClass: 'bg-[#ffaa00]/10',
    icon: <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  'In Progress': {
    colorClass: 'text-[#00f3ff]',
    borderClass: 'border-[#00f3ff]/55',
    bgClass: 'bg-[#00f3ff]/12',
    icon: <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  Completed: {
    colorClass: 'text-[#00ffaa]',
    borderClass: 'border-[#00ffaa]/50',
    bgClass: 'bg-[#00ffaa]/10',
    icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
};

const NEXT_STATUS: Record<MissionStatus, MissionStatus> = {
  Pending: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Pending',
};

export const MissionLog: React.FC<MissionLogProps> = ({
  missions,
  courseOptions = DEFAULT_COURSE_OPTIONS,
  onAddMission,
  onUpdateStatus,
  onDeleteMission,
}) => {
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(courseOptions[0] ?? 'General');
  const [dueDate, setDueDate] = useState('2027-03-20');
  const [statusFilter, setStatusFilter] = useState<'ALL' | MissionStatus>('ALL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddMission(trimmed, course, dueDate);
    setTitle('');
  };

  const filteredMissions =
    statusFilter === 'ALL' ? missions : missions.filter((m) => m.status === statusFilter);

  const counts = {
    Pending: missions.filter((m) => m.status === 'Pending').length,
    'In Progress': missions.filter((m) => m.status === 'In Progress').length,
    Completed: missions.filter((m) => m.status === 'Completed').length,
  };

  return (
    <section
      id="misiones"
      aria-label="Neural Uplink Mission Log"
      className="hud-panel hud-chamfer p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#00f3ff]">
            <Target className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold tracking-wide text-[#e6f1ff]">
              Neural Uplink Mission Log
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-[#9db4d0]">
            Gestión de entregas académicas, evaluaciones en laboratorio e hitos de proyecto
          </p>
        </div>

        {/* Status Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Pending', 'In Progress', 'Completed'] as const).map((tab) => {
            const active = statusFilter === tab;
            const count = tab === 'ALL' ? missions.length : counts[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                  active
                    ? 'bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/70'
                    : 'bg-[#0c0f1a] text-[#9db4d0] border-white/10 hover:border-[#00f3ff]/40 hover:text-white'
                }`}
              >
                <span>{tab === 'ALL' ? 'All' : tab}</span>
                <span className="ml-1.5 font-mono-hud opacity-80">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Assignment / Milestone Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 border border-white/10 bg-[#0b0d17] p-3.5 sm:grid-cols-12"
      >
        <div className="sm:col-span-6">
          <label htmlFor="mission-title" className="sr-only">
            Título de la tarea o hito
          </label>
          <input
            id="mission-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nueva tarea o hito (ej. Guía Arrays Python, Pipeline CI/CD)..."
            className="w-full min-h-[40px] border border-[#00f3ff]/25 bg-[#111423] px-3 py-2 text-sm text-white placeholder:text-[#6f86a6] focus:border-[#00f3ff] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="mission-course" className="sr-only">
            Asignatura
          </label>
          <select
            id="mission-course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full min-h-[40px] border border-[#00f3ff]/25 bg-[#111423] px-2.5 py-2 font-mono-hud text-xs text-[#e6f1ff] focus:border-[#00f3ff] focus:outline-none"
          >
            {courseOptions.map((c) => (
              <option key={c} value={c} className="bg-[#0e111d]">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="mission-date" className="sr-only">
            Fecha objetivo
          </label>
          <input
            id="mission-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full min-h-[40px] border border-[#00f3ff]/25 bg-[#111423] px-2.5 py-2 font-mono-hud text-xs text-[#e6f1ff] focus:border-[#00f3ff] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={!title.trim()}
            className="hud-chamfer-sm flex w-full min-h-[40px] items-center justify-center gap-1.5 border border-[#00f3ff]/70 bg-[#00f3ff]/20 px-4 py-2 text-xs font-bold tracking-wider text-[#00f3ff] hover:bg-[#00f3ff]/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      {/* Missions List */}
      {filteredMissions.length === 0 ? (
        <div className="border border-dashed border-white/15 bg-[#0b0d17]/60 py-10 text-center">
          <p className="font-display text-sm font-semibold text-[#9db4d0]">
            Sin misiones en estado {statusFilter === 'ALL' ? 'activo' : statusFilter}
          </p>
          <p className="mt-1 text-xs text-[#6f86a6]">
            Agrega una nueva asignación académica arriba o cambia el filtro de estado.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.07] border border-white/10 bg-[#0b0d17]/80">
          {filteredMissions.map((mission) => {
            const st = STATUS_CONFIG[mission.status];
            const isDone = mission.status === 'Completed';

            return (
              <div
                key={mission.id}
                className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-white/[0.025] transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStatus(mission.id, isDone ? 'Pending' : 'Completed')
                    }
                    aria-label={
                      isDone ? `Marcar "${mission.title}" como pendiente` : `Completar "${mission.title}"`
                    }
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                      isDone
                        ? 'border-[#00ffaa] bg-[#00ffaa]/20 text-[#00ffaa]'
                        : 'border-white/30 hover:border-[#00f3ff] text-transparent hover:text-[#00f3ff]/60'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        isDone ? 'line-through text-[#7e96b5]' : 'text-[#f0f6ff]'
                      }`}
                    >
                      {mission.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#88a0bd]">
                      <span className="font-mono-hud text-[#00f3ff]">{mission.course}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-hud">Entrega: {mission.dueDate}</span>
                    </div>
                  </div>
                </div>

                {/* Interactive Status Selector & Delete */}
                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(mission.id, NEXT_STATUS[mission.status])}
                    title="Cambiar estado"
                    className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${st.bgClass} ${st.borderClass} ${st.colorClass}`}
                  >
                    {st.icon}
                    <span>{mission.status}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteMission(mission.id)}
                    aria-label={`Eliminar "${mission.title}"`}
                    className="flex h-[34px] w-[34px] items-center justify-center border border-white/10 bg-[#121625] text-[#88a0bd] hover:border-[#ff0055]/60 hover:text-[#ff3377] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
