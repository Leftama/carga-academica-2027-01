import React, { useEffect, useRef, useState } from 'react';
import { Terminal, CornerDownLeft } from 'lucide-react';
import {
  FlattenedBlock,
  MAX_WEEKLY_HOURS,
  ModalityFilter,
  RoomOccupancyStat,
  SCHEDULE_DATA,
  SectionFilter,
  computeMonthlyPaidHours,
  computeSemesterHours,
  formatModulesToHoursLabel,
  modulesToPaidHours,
} from '../data/scheduleData';
import { MissionItem } from './MissionLog';

interface TerminalLine {
  id: string;
  kind: 'input' | 'output' | 'accent' | 'error';
  text: string;
}

interface CyberTerminalProps {
  modality: ModalityFilter;
  section: SectionFilter;
  roomFilter: string | null;
  activeBlocks: FlattenedBlock[];
  allBlocks: FlattenedBlock[];
  roomStats: RoomOccupancyStat[];
  missions: MissionItem[];
  soundEnabled: boolean;
  onChangeModality: (next: ModalityFilter) => void;
  onChangeSection: (next: SectionFilter) => void;
  onSetRoomFilter: (room: string | null) => void;
  onResetAll: () => void;
  onToggleSound: (next: boolean) => void;
  onAddMissionFromCli: (title: string) => void;
}

const QUICK_COMMANDS = [
  'help',
  'filter online',
  'filter presencial',
  'filter all',
  'show stats',
  'list lunes',
  'mission list',
];

const INITIAL_LINES: TerminalLine[] = [
  {
    id: 'init-1',
    kind: 'accent',
    text: 'IRON CITY NEURAL CLI — CARGA ACADEMICA 2027 (PERIODO 2027-01)',
  },
  {
    id: 'init-2',
    kind: 'output',
    text: 'Escribe "help" para ver los comandos disponibles o selecciona un comando rápido.',
  },
];

export const CyberTerminal: React.FC<CyberTerminalProps> = ({
  modality,
  section,
  roomFilter,
  activeBlocks,
  allBlocks,
  roomStats,
  missions,
  soundEnabled,
  onChangeModality,
  onChangeSection,
  onSetRoomFilter,
  onResetAll,
  onToggleSound,
  onAddMissionFromCli,
}) => {
  const [lines, setLines] = useState<TerminalLine[]>(INITIAL_LINES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const appendLines = (newLines: Omit<TerminalLine, 'id'>[]) => {
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setLines((prev) => [
      ...prev.slice(-80),
      ...newLines.map((l, idx) => ({ ...l, id: `${stamp}-${idx}` })),
    ]);
  };

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);

    const lower = trimmed.toLowerCase();
    const parts = lower.split(/\s+/);
    const cmd = parts[0];
    const arg = parts.slice(1).join(' ');

    const out: Omit<TerminalLine, 'id'>[] = [{ kind: 'input', text: `> ${trimmed}` }];

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([]);
      return;
    }

    if (cmd === 'help' || cmd === '?') {
      out.push(
        { kind: 'accent', text: 'COMANDOS DISPONIBLES:' },
        { kind: 'output', text: '  filter all | online | presencial   Filtra la malla horaria por modalidad' },
        { kind: 'output', text: '  filter <001d..006v|doy0101|ccy0011> Filtra por sección o asignatura' },
        { kind: 'output', text: '  room <pn-415|pn-644|pn-433|pn-522|online|clear>  Filtra por sala/lab' },
        { kind: 'output', text: '  show stats                         Muestra módulos, horas y ocupación por sala' },
        { kind: 'output', text: '  list [lunes|martes|miercoles|jueves] Lista bloques horarios activos' },
        { kind: 'output', text: '  mission list | mission add <texto> Consulta o crea tareas en Mission Log' },
        { kind: 'output', text: '  audio on | off                     Controla el sintetizador de sonido HUD' },
        { kind: 'output', text: '  clear                              Limpia la salida del terminal' },
      );
      appendLines(out);
      return;
    }

    if (cmd === 'filter') {
      if (!arg) {
        out.push({ kind: 'error', text: 'Uso: filter [all | online | presencial | <código o sección>]' });
      } else if (arg === 'all' || arg === 'reset') {
        onResetAll();
        const totalMods = allBlocks.reduce((acc, b) => acc + b.modulos, 0);
        out.push({ kind: 'accent', text: `Filtros restablecidos: mostrando ${totalMods} módulos semanales.` });
      } else if (arg === 'online') {
        onChangeModality('Online');
        const onlineMods = allBlocks
          .filter((b) => b.tipo === 'Online')
          .reduce((acc, b) => acc + b.modulos, 0);
        out.push({ kind: 'accent', text: `Filtro aplicado: Clases Online (${onlineMods} módulos).` });
      } else if (arg === 'presencial' || arg === 'labs' || arg === 'lab') {
        onChangeModality('Presencial');
        const labMods = allBlocks
          .filter((b) => b.tipo === 'Presencial')
          .reduce((acc, b) => acc + b.modulos, 0);
        out.push({ kind: 'accent', text: `Filtro aplicado: Presencial en Laboratorios (${labMods} módulos).` });
      } else {
        const matchedBlock = allBlocks.find(
          (b) =>
            b.seccion.toLowerCase() === arg ||
            b.codigo.toLowerCase() === arg,
        );
        if (matchedBlock) {
          const targetKey =
            matchedBlock.seccion.toUpperCase() === 'ONLINE'
              ? matchedBlock.codigo
              : matchedBlock.seccion;
          onChangeSection(targetKey);
          out.push({ kind: 'accent', text: `Filtro de sección/asignatura aplicado: ${targetKey}` });
        } else {
          out.push({ kind: 'error', text: `Sección o modalidad desconocida: "${arg}". Usa "help".` });
        }
      }
      appendLines(out);
      return;
    }

    if (cmd === 'room' || cmd === 'sala') {
      if (!arg || arg === 'clear' || arg === 'all') {
        onSetRoomFilter(null);
        out.push({ kind: 'accent', text: 'Filtro de sala eliminado.' });
      } else {
        const matchedRoom = Array.from(new Set(allBlocks.map((b) => b.sala))).find(
          (sala) =>
            sala.toLowerCase() === arg ||
            sala.toLowerCase().replace(/[\s-]+/g, '').includes(arg.replace(/[\s-]+/g, '')),
        );
        if (matchedRoom) {
          onSetRoomFilter(matchedRoom);
          out.push({ kind: 'accent', text: `Sala filtrada: ${matchedRoom}` });
        } else {
          out.push({ kind: 'error', text: `Sala no encontrada: "${arg}".` });
        }
      }
      appendLines(out);
      return;
    }

    if (cmd === 'show' && (arg === 'stats' || arg === 'metrics' || !arg)) {
      const totalMods = allBlocks.reduce((acc, b) => acc + b.modulos, 0);
      const activeMods = activeBlocks.reduce((acc, b) => acc + b.modulos, 0);
      const activePaidHrs = modulesToPaidHours(activeMods);
      const activeInClass = formatModulesToHoursLabel(activeMods);
      const semesterHrs = computeSemesterHours(activePaidHrs);
      const monthlyHrs = computeMonthlyPaidHours(activePaidHrs);
      out.push(
        {
          kind: 'accent',
          text: `TELEMETRIA PERIODO ${SCHEDULE_DATA.periodo} | Filtro: Modalidad=${modality}, Sección=${section}, Sala=${roomFilter ?? 'Todas'}`,
        },
        {
          kind: 'output',
          text: `  Módulos activos: ${activeMods} / ${totalMods}  |  Horas cronológicas pagadas: ${activePaidHrs} hrs/sem (${activeInClass} aula)`,
        },
        {
          kind: 'output',
          text: `  Semestral (×19 sem): ${semesterHrs} hrs  |  Mensual a liquidar (/5 meses): ${monthlyHrs.toFixed(1)} hrs/mes`,
        },
        ...(totalMods > MAX_WEEKLY_HOURS
          ? [
              {
                kind: 'error' as const,
                text: `  [OVERLOAD WARNING] Carga semanal total (${totalMods} hrs) excede el límite máximo de ${MAX_WEEKLY_HOURS} hrs.`,
              },
            ]
          : []),
        { kind: 'output', text: '  Ocupación semanal por sala:' },
      );
      roomStats.forEach((r) => {
        out.push({
          kind: 'output',
          text: `    - ${r.sala.padEnd(14, ' ')} ${String(r.modules).padStart(2, ' ')} hrs (${r.percentage.toFixed(1)}%)`,
        });
      });
      appendLines(out);
      return;
    }

    if (cmd === 'list' || cmd === 'ls') {
      const normalizedDay = arg.replace('é', 'e').replace('á', 'a');
      const targetBlocks = arg
        ? allBlocks.filter(
            (b) => b.dia.toLowerCase().replace('é', 'e') === normalizedDay,
          )
        : activeBlocks;

      if (targetBlocks.length === 0) {
        out.push({
          kind: 'output',
          text: arg
            ? `No hay bloques registrados para "${arg}".`
            : 'No hay bloques activos con el filtro actual.',
        });
      } else {
        out.push({
          kind: 'accent',
          text: `BLOQUES HORARIOS (${targetBlocks.length} resultados):`,
        });
        targetBlocks.forEach((b) => {
          out.push({
            kind: 'output',
            text: `  [${b.dia.slice(0, 3).toUpperCase()} ${b.inicio}-${b.fin}] ${b.codigo} (${b.seccion}) · ${b.sala} · ${b.modulos}m`,
          });
        });
      }
      appendLines(out);
      return;
    }

    if (cmd === 'mission' || cmd === 'missions' || cmd === 'task') {
      if (!arg || arg === 'list') {
        if (missions.length === 0) {
          out.push({ kind: 'output', text: 'Mission Log vacío.' });
        } else {
          out.push({ kind: 'accent', text: `NEURAL UPLINK MISSION LOG (${missions.length}):` });
          missions.forEach((m) => {
            out.push({
              kind: 'output',
              text: `  [${m.status.toUpperCase()}] ${m.course} · ${m.title} (${m.dueDate})`,
            });
          });
        }
      } else if (arg.startsWith('add ')) {
        const rawTitle = trimmed.slice(cmd.length).trim().slice(3).trim();
        if (!rawTitle) {
          out.push({ kind: 'error', text: 'Uso: mission add <descripción de la tarea>' });
        } else {
          onAddMissionFromCli(rawTitle);
          out.push({ kind: 'accent', text: `Misión agregada al Mission Log: "${rawTitle}"` });
        }
      } else {
        out.push({ kind: 'error', text: 'Uso: mission list | mission add <descripción>' });
      }
      appendLines(out);
      return;
    }

    if (cmd === 'audio') {
      if (arg === 'on') {
        onToggleSound(true);
        out.push({ kind: 'accent', text: 'Sintetizador Audio HUD activado.' });
      } else if (arg === 'off') {
        onToggleSound(false);
        out.push({ kind: 'accent', text: 'Sintetizador Audio HUD silenciado.' });
      } else {
        out.push({
          kind: 'output',
          text: `Estado actual Audio HUD: ${soundEnabled ? 'Activo' : 'Silencio'}. Usa "audio on" o "audio off".`,
        });
      }
      appendLines(out);
      return;
    }

    out.push({
      kind: 'error',
      text: `Comando no reconocido: "${trimmed}". Escribe "help" para ver opciones.`,
    });
    appendLines(out);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput('');
  };

  return (
    <section
      id="terminal"
      aria-label="Cyberpunk Command-Line Interface"
      className="hud-panel hud-chamfer border-[#00f3ff]/35 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#00ffaa] shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base sm:text-lg font-bold tracking-wide text-[#e6f1ff]">
            Iron City Command-Line Terminal
          </h2>
        </div>

        {/* Clickable Quick Commands */}
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_COMMANDS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => executeCommand(q)}
              className="border border-white/10 bg-[#0b0d17] px-2.5 py-1 font-mono-hud text-[11px] text-[#9db4d0] hover:border-[#00f3ff]/50 hover:text-[#00f3ff] transition-colors cursor-pointer whitespace-nowrap"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Output Buffer */}
      <div
        ref={scrollRef}
        className="mt-3 h-52 overflow-y-auto border border-white/10 bg-[#07080d] p-3.5 font-mono-hud text-xs leading-relaxed"
      >
        {lines.length === 0 ? (
          <span className="text-[#6f86a6]">Terminal limpio. Escribe &quot;help&quot; para comenzar.</span>
        ) : (
          lines.map((line) => (
            <div
              key={line.id}
              className={`whitespace-pre-wrap break-words ${
                line.kind === 'input'
                  ? 'text-[#00f3ff] font-bold mt-1'
                  : line.kind === 'accent'
                    ? 'text-[#00ffaa]'
                    : line.kind === 'error'
                      ? 'text-[#ff3377]'
                      : 'text-[#c4d5eb]'
              }`}
            >
              {line.text}
            </div>
          ))
        )}
      </div>

      {/* Prompt Input */}
      <form
        onSubmit={handleSubmit}
        className="mt-2.5 flex items-center gap-2 border border-[#00f3ff]/35 bg-[#090b12] px-3 py-2"
      >
        <span className="font-mono-hud text-xs font-bold text-[#00ffaa] shrink-0">
          hunter@ironcity:~$
        </span>
        <label htmlFor="cli-input" className="sr-only">
          Entrada de comandos del terminal
        </label>
        <input
          id="cli-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Escribe un comando (ej. "filter online", "show stats", "help")...'
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent font-mono-hud text-xs sm:text-sm text-white placeholder:text-[#5c7290] focus:outline-none"
        />
        <button
          type="submit"
          className="flex items-center gap-1 border border-[#00f3ff]/40 bg-[#00f3ff]/15 px-3 py-1 font-mono-hud text-xs font-semibold text-[#00f3ff] hover:bg-[#00f3ff]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Run</span>
          <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
};
