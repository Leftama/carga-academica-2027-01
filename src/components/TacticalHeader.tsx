import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface TacticalHeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const TacticalHeader: React.FC<TacticalHeaderProps> = ({
  soundEnabled,
  onToggleSound,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#00f3ff]/20 bg-[#0a0a10]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Title */}
        <a
          href="#top"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-[#00f3ff]"
          >
            <polygon
              points="16,2 29,9.5 29,22.5 16,30 3,22.5 3,9.5"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="rgba(0, 243, 255, 0.08)"
            />
            <polygon
              points="16,8 23,12 23,20 16,24 9,20 9,12"
              stroke="#ff0055"
              strokeWidth="1.5"
              fill="none"
            />
            <circle cx="16" cy="16" r="2.2" fill="#00f3ff" />
          </svg>
          <span className="font-display text-sm font-bold tracking-wider text-[#e6f1ff] sm:text-base truncate max-w-[220px] sm:max-w-[380px] xl:max-w-none">
            HUNTER-WARRIOR ACADEMIC DASHBOARD // CARGA 2027
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-semibold tracking-wide text-[#9db4d0]"
        >
          <a
            href="#horario"
            className="hover:text-[#00f3ff] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
          >
            Horario
          </a>
          <a
            href="#analitica"
            className="hover:text-[#00f3ff] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
          >
            Analítica
          </a>
          <a
            href="#honorarios"
            className="hover:text-[#ffaa00] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
          >
            Créditos
          </a>
          <a
            href="#resumen"
            className="hover:text-[#00ffaa] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
          >
            Asignaturas
          </a>
          <a
            href="#misiones"
            className="hover:text-[#00f3ff] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
          >
            Misiones
          </a>
          <a
            href="#terminal"
            className="hover:text-[#00ffaa] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#00f3ff]"
          >
            Terminal
          </a>
        </nav>

        {/* Zone 3: Single primary action (Audio HUD Toggle) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className={`hud-chamfer-sm flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00f3ff] ${
              soundEnabled
                ? 'bg-[#00f3ff]/15 text-[#00f3ff] border border-[#00f3ff]/60 shadow-[0_0_16px_rgba(0,243,255,0.25)]'
                : 'bg-[#141726] text-[#9db4d0] border border-[#00f3ff]/25 hover:border-[#00f3ff]/55 hover:text-[#e6f1ff]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Audio HUD Activo' : 'Audio HUD Silencio'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
