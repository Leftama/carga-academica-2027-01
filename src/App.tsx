import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  SCHEDULE_DATA,
  MAX_WEEKLY_HOURS,
  ModalityFilter,
  ModalityType,
  SectionFilter,
  FlattenedBlock,
  getInitialBlocks,
  buildDynamicSectionFilters,
  matchesFilter,
  computeRoomStats,
  formatModulesToHoursLabel,
  getSectionKey,
  modulesToPaidHours,
} from './data/scheduleData';
import { TacticalHeader } from './components/TacticalHeader';
import { HudFilterBar } from './components/HudFilterBar';
import { ScheduleGrid } from './components/ScheduleGrid';
import { TacticalAnalytics } from './components/TacticalAnalytics';
import { CreditCalculator } from './components/CreditCalculator';
import { CourseSummaryTable } from './components/CourseSummaryTable';
import { MissionLog, MissionItem, MissionStatus } from './components/MissionLog';
import { CyberTerminal } from './components/CyberTerminal';
import { ScheduleBlockModal, ModalMode } from './components/ScheduleBlockModal';
import { cyberAudio } from './utils/cyberAudio';

const SCHEDULE_STORAGE_KEY = 'hw_carga_2027_schedule_blocks_v1';
const SECTION_ORDER_STORAGE_KEY = 'hw_carga_2027_section_order_v1';
const MISSIONS_STORAGE_KEY = 'hw_carga_2027_missions';

const DEFAULT_MISSIONS: MissionItem[] = [
  {
    id: 'm-1',
    title: 'Preparar laboratorio inicial de estructuras de control (001D - 006V)',
    course: 'ISY1101',
    dueDate: '2027-03-15',
    status: 'In Progress',
  },
  {
    id: 'm-2',
    title: 'Configurar repositorio y pipeline CI/CD base en GitHub Actions',
    course: 'DOY0101',
    dueDate: '2027-03-22',
    status: 'Pending',
  },
  {
    id: 'm-3',
    title: 'Diagrama de arquitectura VPC y subredes para clase sincrónica',
    course: 'CCY0011',
    dueDate: '2027-03-18',
    status: 'Completed',
  },
];

export default function App() {
  const [blocks, setBlocks] = useState<FlattenedBlock[]>(() => {
    try {
      const raw = localStorage.getItem(SCHEDULE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return getInitialBlocks();
  });

  const [isModified, setIsModified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SCHEDULE_STORAGE_KEY) !== null;
    } catch {
      return false;
    }
  });

  const [sectionOrder, setSectionOrder] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SECTION_ORDER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [modality, setModality] = useState<ModalityFilter>('ALL');
  const [section, setSection] = useState<SectionFilter>('ALL');
  const [roomFilter, setRoomFilter] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const [missions, setMissions] = useState<MissionItem[]>(() => {
    try {
      const raw = localStorage.getItem(MISSIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_MISSIONS;
  });

  useEffect(() => {
    if (isModified) {
      try {
        localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(blocks));
      } catch {
        // ignore storage errors
      }
    }
  }, [blocks, isModified]);

  useEffect(() => {
    try {
      localStorage.setItem(SECTION_ORDER_STORAGE_KEY, JSON.stringify(sectionOrder));
    } catch {
      // ignore storage errors
    }
  }, [sectionOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(missions));
    } catch {
      // ignore storage errors
    }
  }, [missions]);

  const totalModules = useMemo(
    () => blocks.reduce((acc, b) => acc + b.modulos, 0),
    [blocks],
  );

  const activeDaysCount = useMemo(
    () => new Set(blocks.map((b) => b.dia)).size,
    [blocks],
  );

  const sectionOptions = useMemo(() => buildDynamicSectionFilters(blocks), [blocks]);

  const activeBlocks = useMemo(
    () => blocks.filter((b) => matchesFilter(b, modality, section, roomFilter)),
    [blocks, modality, section, roomFilter],
  );

  const activeModules = useMemo(
    () => activeBlocks.reduce((acc, b) => acc + b.modulos, 0),
    [activeBlocks],
  );

  const allRoomStats = useMemo(
    () => computeRoomStats(blocks, totalModules),
    [blocks, totalModules],
  );

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedBlockId) ?? null,
    [blocks, selectedBlockId],
  );

  const distinctRooms = useMemo(
    () => Array.from(new Set(blocks.map((b) => b.sala))),
    [blocks],
  );

  const courseOptions = useMemo(
    () => Array.from(new Set([...blocks.map((b) => b.codigo), 'General'])),
    [blocks],
  );

  const handleSetSound = (next: boolean) => {
    setSoundEnabled(next);
    cyberAudio.setEnabled(next);
  };

  const handleToggleSound = () => {
    handleSetSound(!soundEnabled);
  };

  const handleChangeModality = (next: ModalityFilter) => {
    cyberAudio.playClick();
    setModality(next);
  };

  const handleChangeSection = (next: SectionFilter) => {
    cyberAudio.playClick();
    setSection(next);
  };

  const handleToggleRoom = (room: string) => {
    cyberAudio.playClick();
    setRoomFilter((prev) => (prev === room ? null : room));
  };

  const handleSelectBlock = (block: FlattenedBlock | null) => {
    if (block) {
      cyberAudio.playLockOn();
      setSelectedBlockId(block.id);
    } else {
      cyberAudio.playClick();
      setSelectedBlockId(null);
    }
  };

  const handleResetAll = () => {
    cyberAudio.playClick();
    setModality('ALL');
    setSection('ALL');
    setRoomFilter(null);
    setSelectedBlockId(null);
  };

  // Drag & Drop Move Block on Board
  const handleMoveBlock = (
    id: string,
    targetDay: string,
    newStart: string,
    newEnd: string,
  ) => {
    cyberAudio.playLockOn();
    setIsModified(true);
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, dia: targetDay, inicio: newStart, fin: newEnd } : b,
      ),
    );
  };

  // CRUD: Create Block / Course / Section
  const handleCreateBlock = (data: Omit<FlattenedBlock, 'id'>) => {
    cyberAudio.playLockOn();
    const newId = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newBlock: FlattenedBlock = { ...data, id: newId };
    setIsModified(true);
    setBlocks((prev) => [...prev, newBlock]);
    setSelectedBlockId(newId);
    setModalMode(null);
  };

  // CRUD: Update single block (or optionally apply metadata across entire section)
  const handleUpdateBlock = (
    id: string,
    data: Omit<FlattenedBlock, 'id'>,
    applyMetaToSection: boolean,
  ) => {
    cyberAudio.playLockOn();
    const original = blocks.find((b) => b.id === id);
    const oldSectionKey = original ? getSectionKey(original) : null;
    setIsModified(true);
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          return { ...data, id };
        }
        if (applyMetaToSection && oldSectionKey && getSectionKey(b) === oldSectionKey) {
          return {
            ...b,
            codigo: data.codigo,
            seccion: data.seccion,
            nombre: data.nombre,
            tipo: data.tipo,
          };
        }
        return b;
      }),
    );
    setModalMode(null);
  };

  // CRUD: Update entire section/course from CourseSummaryTable
  const handleUpdateSection = (
    oldSectionKey: string,
    updates: {
      codigo: string;
      seccion: string;
      nombre: string;
      sala: string;
      tipo: ModalityType;
    },
  ) => {
    cyberAudio.playLockOn();
    setIsModified(true);
    setBlocks((prev) =>
      prev.map((b) =>
        getSectionKey(b) === oldSectionKey
          ? {
              ...b,
              codigo: updates.codigo,
              seccion: updates.seccion,
              nombre: updates.nombre,
              sala: updates.sala,
              tipo: updates.tipo,
            }
          : b,
      ),
    );
    const nextKey =
      updates.seccion.toUpperCase() === 'ONLINE' ? updates.codigo : updates.seccion;
    setSectionOrder((prev) => prev.map((k) => (k === oldSectionKey ? nextKey : k)));
    if (section === oldSectionKey) {
      setSection(nextKey);
    }
    setModalMode(null);
  };

  // CRUD: Delete single block
  const handleDeleteBlock = (id: string) => {
    cyberAudio.playClick();
    setIsModified(true);
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (selectedBlockId === id) {
      setSelectedBlockId(null);
    }
    setModalMode(null);
  };

  // CRUD: Delete entire section
  const handleDeleteSection = (sectionKey: string) => {
    cyberAudio.playClick();
    setIsModified(true);
    setBlocks((prev) => prev.filter((b) => getSectionKey(b) !== sectionKey));
    setSectionOrder((prev) => prev.filter((k) => k !== sectionKey));
    if (section === sectionKey) {
      setSection('ALL');
    }
    if (selectedBlock && getSectionKey(selectedBlock) === sectionKey) {
      setSelectedBlockId(null);
    }
  };

  const handleRestoreDefaultSchedule = () => {
    cyberAudio.playLockOn();
    try {
      localStorage.removeItem(SCHEDULE_STORAGE_KEY);
      localStorage.removeItem(SECTION_ORDER_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setBlocks(getInitialBlocks());
    setSectionOrder([]);
    setIsModified(false);
    setModality('ALL');
    setSection('ALL');
    setRoomFilter(null);
    setSelectedBlockId(null);
  };

  const handleAddMission = (title: string, course: string, dueDate: string) => {
    cyberAudio.playLockOn();
    const newItem: MissionItem = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      course,
      dueDate,
      status: 'Pending',
    };
    setMissions((prev) => [newItem, ...prev]);
  };

  const handleUpdateMissionStatus = (id: string, status: MissionStatus) => {
    cyberAudio.playClick();
    setMissions((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

  const handleDeleteMission = (id: string) => {
    cyberAudio.playClick();
    setMissions((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div id="top" className="relative min-h-screen bg-[#0a0a10] text-[#e6f1ff]">
      {/* Subtle tactical scanlines & non-blocking cybernetic beam */}
      <div className="pointer-events-none fixed inset-0 z-0 hud-scanlines" aria-hidden="true" />
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-20 bg-gradient-to-b from-transparent via-[#00f3ff]/[0.04] to-transparent hud-scan-beam"
        aria-hidden="true"
      />

      {/* Top Navigation Bar */}
      <TacticalHeader soundEnabled={soundEnabled} onToggleSound={handleToggleSound} />

      {/* Main Command Center Viewport */}
      <main className="relative z-10 mx-auto max-w-[1440px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Hero Overview Strip */}
        <section aria-label="Resumen del Periodo Académico" className="hud-panel hud-chamfer p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-hud text-[#00f3ff]">
                <span>Iron City Neural Interface</span>
                <span aria-hidden="true">·</span>
                <span>Zalem Cyber-Grid</span>
                <span aria-hidden="true">·</span>
                <span>Periodo {SCHEDULE_DATA.periodo}</span>
              </div>
              <h1
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Carga Académica 2027
              </h1>
              <p className="text-sm sm:text-base text-[#a9bed8] leading-relaxed">
                Centro de comando interactivo para organizar bloques horarios por arrastre,
                administrar asignaturas y secciones, analizar ocupación de salas y proyectar honorarios.
              </p>
            </div>

            {/* 4 Key Period Metrics (Live) */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
              <div className="border border-[#00f3ff]/25 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Periodo</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#00f3ff]">
                  {SCHEDULE_DATA.periodo}
                </div>
              </div>
              <div className="border border-[#00ffaa]/25 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Módulos (40m)</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#00ffaa]">
                  {totalModules}
                </div>
              </div>
              <div
                className={`border px-4 py-3 ${
                  totalModules > MAX_WEEKLY_HOURS
                    ? 'border-[#ff0055] bg-[#ff0055]/15'
                    : 'border-[#ffaa00]/25 bg-[#0c0f1a]'
                }`}
              >
                <div className="text-xs text-[#88a0bd]">Horas Cronológicas</div>
                <div
                  className={`mt-1 font-mono-hud text-xl font-bold ${
                    totalModules > MAX_WEEKLY_HOURS ? 'text-[#ff3377]' : 'text-[#ffaa00]'
                  }`}
                >
                  {modulesToPaidHours(totalModules)} / {MAX_WEEKLY_HOURS} hrs
                </div>
              </div>
              <div className="border border-[#ff0055]/30 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Días Activos</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#ff4d88]">
                  {activeDaysCount} / 5
                </div>
              </div>
            </div>
          </div>

          {totalModules > MAX_WEEKLY_HOURS && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-[#ff0055] bg-[#ff0055]/15 px-4 py-2.5 text-xs"
            >
              <span className="flex items-center gap-2 font-semibold text-white">
                <AlertTriangle className="h-4 w-4 text-[#ff3377] shrink-0" aria-hidden="true" />
                <span className="font-display tracking-wider text-[#ff3377]">
                  OVERLOAD WARNING:
                </span>
                <span>
                  La carga semanal ({modulesToPaidHours(totalModules)} hrs) supera el límite máximo docente de {MAX_WEEKLY_HOURS} horas semanales.
                </span>
              </span>
              <span className="font-mono-hud font-bold text-[#ff4d88]">
                +{modulesToPaidHours(totalModules) - MAX_WEEKLY_HOURS} hrs sobre límite
              </span>
            </div>
          )}
        </section>

        {/* Dynamic HUD Filters */}
        <HudFilterBar
          modality={modality}
          section={section}
          sectionOptions={sectionOptions}
          roomFilter={roomFilter}
          activeModules={activeModules}
          totalModules={totalModules}
          onChangeModality={handleChangeModality}
          onChangeSection={handleChangeSection}
          onClearRoom={() => {
            cyberAudio.playClick();
            setRoomFilter(null);
          }}
          onResetAll={handleResetAll}
        />

        {/* Interactive Weekly Schedule Grid (Mon-Fri with Drag & Drop + CRUD) */}
        <ScheduleGrid
          blocks={blocks}
          modality={modality}
          section={section}
          roomFilter={roomFilter}
          selectedBlock={selectedBlock}
          isModified={isModified}
          onSelectBlock={handleSelectBlock}
          onFilterBySection={handleChangeSection}
          onFilterByRoom={handleToggleRoom}
          onMoveBlock={handleMoveBlock}
          onOpenCreateModal={(initialDay, initialStart) => {
            cyberAudio.playClick();
            setModalMode({ type: 'create', initialDay, initialStart });
          }}
          onOpenEditBlock={(block) => {
            cyberAudio.playClick();
            setModalMode({ type: 'edit-block', block });
          }}
          onDeleteBlock={handleDeleteBlock}
          onRestoreDefaultSchedule={handleRestoreDefaultSchedule}
        />

        {/* Tactical Analytics Gauges & Lab Occupancy */}
        <TacticalAnalytics
          totalModules={totalModules}
          activeModules={activeModules}
          activeBlocks={activeBlocks}
          allRoomStats={allRoomStats}
          activeRoomFilter={roomFilter}
          onToggleRoomFilter={handleToggleRoom}
        />

        {/* Iron City Credit Calculator */}
        <CreditCalculator
          totalModules={totalModules}
          activeModules={activeModules}
          onSliderTick={() => cyberAudio.playTick()}
        />

        {/* Course & Section Registry Table (Sortable & Editable) */}
        <CourseSummaryTable
          allBlocks={blocks}
          sectionOrder={sectionOrder}
          activeSection={section}
          onSelectSection={handleChangeSection}
          onReorderSections={(next) => {
            cyberAudio.playClick();
            setSectionOrder(next);
          }}
          onEditSection={(sectionKey, sample, blockCount) => {
            cyberAudio.playClick();
            setModalMode({
              type: 'edit-section',
              sectionKey,
              sample,
              blockCount,
            });
          }}
          onDeleteSection={handleDeleteSection}
          onAddNew={() => {
            cyberAudio.playClick();
            setModalMode({ type: 'create' });
          }}
        />

        {/* Neural Uplink Mission Log */}
        <MissionLog
          missions={missions}
          courseOptions={courseOptions}
          onAddMission={handleAddMission}
          onUpdateStatus={handleUpdateMissionStatus}
          onDeleteMission={handleDeleteMission}
        />

        {/* Retro Cyberpunk CLI Terminal */}
        <CyberTerminal
          modality={modality}
          section={section}
          roomFilter={roomFilter}
          activeBlocks={activeBlocks}
          allBlocks={blocks}
          roomStats={allRoomStats}
          missions={missions}
          soundEnabled={soundEnabled}
          onChangeModality={handleChangeModality}
          onChangeSection={handleChangeSection}
          onSetRoomFilter={(room) => {
            cyberAudio.playClick();
            setRoomFilter(room);
          }}
          onResetAll={handleResetAll}
          onToggleSound={handleSetSound}
          onAddMissionFromCli={(title) => handleAddMission(title, 'General', '2027-03-30')}
        />
      </main>

      {/* Block / Course / Section CRUD Modal */}
      {modalMode && (
        <ScheduleBlockModal
          mode={modalMode}
          existingRooms={distinctRooms}
          onClose={() => {
            cyberAudio.playClick();
            setModalMode(null);
          }}
          onCreateBlock={handleCreateBlock}
          onUpdateBlock={handleUpdateBlock}
          onUpdateSection={handleUpdateSection}
          onDeleteBlock={handleDeleteBlock}
        />
      )}

      {/* Quiet Footer */}
      <footer className="relative z-10 mt-10 border-t border-white/10 bg-[#08090f] py-5">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 text-xs text-[#7e96b5] sm:flex-row sm:px-6 lg:px-8">
          <span>Carga Académica 2027 · Periodo {SCHEDULE_DATA.periodo}</span>
          <span>
            {modulesToPaidHours(totalModules)} hrs cronológicas semanales ({formatModulesToHoursLabel(totalModules)} aula) · {totalModules} módulos totales
          </span>
        </div>
      </footer>
    </div>
  );
}
