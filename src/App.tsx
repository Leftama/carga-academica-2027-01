import { useMemo, useState } from 'react';
import {
  SCHEDULE_DATA,
  ModalityFilter,
  SectionFilter,
  FlattenedBlock,
  getAllBlocks,
  matchesFilter,
  computeRoomStats,
  formatModulesToHoursLabel,
} from './data/scheduleData';
import { TacticalHeader } from './components/TacticalHeader';
import { HudFilterBar } from './components/HudFilterBar';
import { ScheduleGrid } from './components/ScheduleGrid';
import { TacticalAnalytics } from './components/TacticalAnalytics';
import { CreditCalculator } from './components/CreditCalculator';
import { CourseSummaryTable } from './components/CourseSummaryTable';
import { cyberAudio } from './utils/cyberAudio';

export default function App() {
  const [modality, setModality] = useState<ModalityFilter>('ALL');
  const [section, setSection] = useState<SectionFilter>('ALL');
  const [roomFilter, setRoomFilter] = useState<string | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<FlattenedBlock | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const allBlocks = useMemo(() => getAllBlocks(), []);

  const activeBlocks = useMemo(
    () => allBlocks.filter((b) => matchesFilter(b, modality, section, roomFilter)),
    [allBlocks, modality, section, roomFilter],
  );

  const activeModules = useMemo(
    () => activeBlocks.reduce((acc, b) => acc + b.modulos, 0),
    [activeBlocks],
  );

  const allRoomStats = useMemo(
    () => computeRoomStats(allBlocks, SCHEDULE_DATA.modulos_totales),
    [allBlocks],
  );

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    cyberAudio.setEnabled(next);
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
    } else {
      cyberAudio.playClick();
    }
    setSelectedBlock(block);
  };

  const handleResetAll = () => {
    cyberAudio.playClick();
    setModality('ALL');
    setSection('ALL');
    setRoomFilter(null);
    setSelectedBlock(null);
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
                Centro de comando interactivo para gestión de bloques presenciales en laboratorios,
                asignaturas en línea, métricas de ocupación por sala y proyección neta de honorarios.
              </p>
            </div>

            {/* 4 Key Period Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
              <div className="border border-[#00f3ff]/25 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Periodo</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#00f3ff]">
                  {SCHEDULE_DATA.periodo}
                </div>
              </div>
              <div className="border border-[#00ffaa]/25 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Módulos Totales</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#00ffaa]">
                  {SCHEDULE_DATA.modulos_totales}
                </div>
              </div>
              <div className="border border-[#ffaa00]/25 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Horas Semanales</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#ffaa00]">
                  {formatModulesToHoursLabel(SCHEDULE_DATA.modulos_totales)}
                </div>
              </div>
              <div className="border border-[#ff0055]/30 bg-[#0c0f1a] px-4 py-3">
                <div className="text-xs text-[#88a0bd]">Días Activos</div>
                <div className="mt-1 font-mono-hud text-xl font-bold text-[#ff4d88]">
                  4 / 5
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic HUD Filters */}
        <HudFilterBar
          modality={modality}
          section={section}
          roomFilter={roomFilter}
          activeModules={activeModules}
          totalModules={SCHEDULE_DATA.modulos_totales}
          onChangeModality={handleChangeModality}
          onChangeSection={handleChangeSection}
          onClearRoom={() => {
            cyberAudio.playClick();
            setRoomFilter(null);
          }}
          onResetAll={handleResetAll}
        />

        {/* Interactive Weekly Schedule Grid (Mon-Fri) */}
        <ScheduleGrid
          modality={modality}
          section={section}
          roomFilter={roomFilter}
          selectedBlock={selectedBlock}
          onSelectBlock={handleSelectBlock}
          onFilterBySection={handleChangeSection}
          onFilterByRoom={handleToggleRoom}
        />

        {/* Tactical Analytics Gauges & Lab Occupancy */}
        <TacticalAnalytics
          totalModules={SCHEDULE_DATA.modulos_totales}
          activeModules={activeModules}
          activeBlocks={activeBlocks}
          allRoomStats={allRoomStats}
          activeRoomFilter={roomFilter}
          onToggleRoomFilter={handleToggleRoom}
        />

        {/* Iron City Credit Calculator */}
        <CreditCalculator
          totalModules={SCHEDULE_DATA.modulos_totales}
          activeModules={activeModules}
          onSliderTick={() => cyberAudio.playTick()}
        />

        {/* Course & Section Registry Table */}
        <CourseSummaryTable
          allBlocks={allBlocks}
          activeSection={section}
          onSelectSection={handleChangeSection}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 mt-10 border-t border-white/10 bg-[#08090f] py-5">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 text-xs text-[#7e96b5] sm:flex-row sm:px-6 lg:px-8">
          <span>Carga Académica 2027 · Periodo {SCHEDULE_DATA.periodo}</span>
          <span>21.33 horas cronológicas semanales · 32 módulos totales</span>
        </div>
      </footer>
    </div>
  );
}
