import React, { useEffect, useState } from 'react';
import { AlertTriangle, Calculator, Coins, Percent, RotateCcw } from 'lucide-react';
import {
  MAX_WEEKLY_HOURS,
  SEMESTER_MONTHS,
  SEMESTER_WEEKS,
  computeMonthlyPaidHours,
  computeSemesterHours,
  modulesToPaidHours,
} from '../data/scheduleData';

interface CreditCalculatorProps {
  totalModules: number;
  activeModules: number;
  onSliderTick: () => void;
}

type LoadScope = 'total' | 'filtered';

interface StoredCalcPrefs {
  hourlyRate: number;
  taxPercent: number;
  scope: LoadScope;
}

const STORAGE_KEY = 'hw_carga_2027_calc_prefs_v2';

const DEFAULT_PREFS: StoredCalcPrefs = {
  hourlyRate: 22000,
  taxPercent: 13.75,
  scope: 'total',
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export const CreditCalculator: React.FC<CreditCalculatorProps> = ({
  totalModules,
  activeModules,
  onSliderTick,
}) => {
  const [prefs, setPrefs] = useState<StoredCalcPrefs>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage failure
    }
    return DEFAULT_PREFS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage failure
    }
  }, [prefs]);

  const effectiveModules = prefs.scope === 'total' ? totalModules : activeModules;
  const weeklyHours = modulesToPaidHours(effectiveModules);
  const semesterHours = computeSemesterHours(weeklyHours);
  const monthlyPaidHours = computeMonthlyPaidHours(weeklyHours);

  const monthlyGross = monthlyPaidHours * prefs.hourlyRate;
  const monthlyTax = monthlyGross * (prefs.taxPercent / 100);
  const monthlyNet = monthlyGross - monthlyTax;
  const isOverloaded = weeklyHours > MAX_WEEKLY_HOURS;

  const updatePref = <K extends keyof StoredCalcPrefs>(key: K, value: StoredCalcPrefs[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <section
      id="honorarios"
      aria-label="Calculadora de Créditos y Honorarios Iron City"
      className="hud-panel hud-chamfer p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#ffaa00]">
            <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold tracking-wide text-[#e6f1ff]">
              Calculadora de Créditos Iron City
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-[#9db4d0]">
            Fórmula semestral oficial: ((Horas Semanales × {SEMESTER_WEEKS} sem) / {SEMESTER_MONTHS} meses) × Valor Hora Docente
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scope Toggle */}
          <div className="inline-flex border border-white/15 bg-[#0b0d17] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => updatePref('scope', 'total')}
              className={`px-3 py-1.5 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                prefs.scope === 'total'
                  ? 'bg-[#00f3ff]/20 text-[#00f3ff]'
                  : 'text-[#9db4d0] hover:text-white'
              }`}
            >
              Carga Total ({totalModules} hrs)
            </button>
            <button
              type="button"
              onClick={() => updatePref('scope', 'filtered')}
              className={`px-3 py-1.5 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                prefs.scope === 'filtered'
                  ? 'bg-[#00f3ff]/20 text-[#00f3ff]'
                  : 'text-[#9db4d0] hover:text-white'
              }`}
            >
              Filtro Activo ({activeModules} hrs)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPrefs(DEFAULT_PREFS)}
            title="Restaurar valores por defecto"
            className="flex items-center gap-1.5 border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#9db4d0] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Overload Warning if selected scope exceeds 40 weekly hours */}
      {isOverloaded && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-3 border border-[#ff0055] bg-[#ff0055]/15 px-4 py-2.5 text-xs"
        >
          <span className="flex items-center gap-2 font-semibold text-[#ff4d88]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-display tracking-wider">OVERLOAD WARNING</span>
            <span className="font-body text-white">
              · La carga calculada ({weeklyHours} hrs/sem) supera el máximo de {MAX_WEEKLY_HOURS} horas semanales.
            </span>
          </span>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls & Hour Breakdown Column */}
        <div className="space-y-5 lg:col-span-6">
          {/* Hourly Rate Slider + Numeric Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="rate-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#e6f1ff]"
              >
                <Coins className="h-4 w-4 text-[#00f3ff]" aria-hidden="true" />
                <span>Valor Hora Docente ($)</span>
              </label>
              <div className="flex items-center border border-[#00f3ff]/40 bg-[#0b0d17] px-2.5 py-1">
                <span className="font-mono-hud text-xs text-[#00f3ff] mr-1">$</span>
                <input
                  id="rate-input"
                  type="number"
                  min={1000}
                  max={100000}
                  step={500}
                  value={prefs.hourlyRate}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    updatePref('hourlyRate', val);
                  }}
                  className="w-24 bg-transparent font-mono-hud text-sm font-bold text-white text-right focus:outline-none"
                />
              </div>
            </div>

            <input
              type="range"
              aria-label="Control deslizante de valor hora docente"
              min={5000}
              max={60000}
              step={500}
              value={Math.min(60000, Math.max(5000, prefs.hourlyRate))}
              onChange={(e) => {
                onSliderTick();
                updatePref('hourlyRate', Number(e.target.value));
              }}
              className="hud-slider w-full"
            />
            <div className="flex justify-between font-mono-hud text-[11px] text-[#7e96b5]">
              <span>$5.000</span>
              <span>1 módulo (40 min) = 1 hr cronológica (60 min)</span>
              <span>$60.000</span>
            </div>
          </div>

          {/* Tax Retention Slider + Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="tax-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#e6f1ff]"
              >
                <Percent className="h-4 w-4 text-[#ffaa00]" aria-hidden="true" />
                <span>Tasa de Retención de Impuestos (%)</span>
              </label>
              <div className="flex items-center border border-[#ffaa00]/40 bg-[#0b0d17] px-2.5 py-1">
                <input
                  id="tax-input"
                  type="number"
                  min={0}
                  max={50}
                  step={0.25}
                  value={prefs.taxPercent}
                  onChange={(e) => {
                    const val = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                    updatePref('taxPercent', val);
                  }}
                  className="w-16 bg-transparent font-mono-hud text-sm font-bold text-[#ffaa00] text-right focus:outline-none"
                />
                <span className="font-mono-hud text-xs text-[#ffaa00] ml-1">%</span>
              </div>
            </div>

            <input
              type="range"
              aria-label="Control deslizante de retención de impuestos"
              min={0}
              max={35}
              step={0.25}
              value={Math.min(35, Math.max(0, prefs.taxPercent))}
              onChange={(e) => {
                onSliderTick();
                updatePref('taxPercent', Number(e.target.value));
              }}
              className="hud-slider hud-slider-amber w-full"
            />
            <div className="flex justify-between font-mono-hud text-[11px] text-[#7e96b5]">
              <span>0%</span>
              <span>Boleta honorarios estándar: 13.75%</span>
              <span>35%</span>
            </div>
          </div>

          {/* 3-Step Official Semester Hour Breakdown */}
          <div className="grid grid-cols-3 gap-2.5 border border-white/10 bg-[#0b0d17] p-3">
            <div>
              <span className="block text-[11px] text-[#88a0bd]">Horas Semanales</span>
              <span className="mt-1 block font-mono-hud text-lg font-bold text-[#00f3ff]">
                {weeklyHours} hrs
              </span>
              <span className="font-mono-hud text-[10px] text-[#7e96b5]">
                {effectiveModules} mód. (1:1)
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#88a0bd]">Horas Semestrales</span>
              <span className="mt-1 block font-mono-hud text-lg font-bold text-white">
                {semesterHours} hrs
              </span>
              <span className="font-mono-hud text-[10px] text-[#7e96b5]">
                × {SEMESTER_WEEKS} semanas
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#88a0bd]">Horas a Liquidar</span>
              <span className="mt-1 block font-mono-hud text-lg font-bold text-[#00ffaa]">
                {monthlyPaidHours.toFixed(1)} hrs
              </span>
              <span className="font-mono-hud text-[10px] text-[#7e96b5]">
                / {SEMESTER_MONTHS} meses (×3.8)
              </span>
            </div>
          </div>
        </div>

        {/* Output Readout Column */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6">
          <div className="hud-chamfer-sm border border-white/10 bg-[#0c0f1a] p-4 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[#88a0bd]">
              Remuneración Bruta Mensual
            </span>
            <div className="mt-2 font-mono-hud text-2xl font-bold text-[#e6f1ff]">
              {formatCurrency(monthlyGross)}
            </div>
            <span className="mt-1 font-mono-hud text-xs text-[#00f3ff]">
              {monthlyPaidHours.toFixed(1)} hrs/mes × {formatCurrency(prefs.hourlyRate)}
            </span>
          </div>

          <div className="hud-chamfer-sm border border-white/10 bg-[#0c0f1a] p-4 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[#88a0bd]">
              Retención Impuestos ({prefs.taxPercent.toFixed(2)}%)
            </span>
            <div className="mt-2 font-mono-hud text-2xl font-bold text-[#ffaa00]">
              -{formatCurrency(monthlyTax)}
            </div>
            <span className="mt-1 font-mono-hud text-xs text-[#9db4d0]">
              Descuento mensual aplicado
            </span>
          </div>

          <div className="hud-chamfer-tl-br sm:col-span-2 border border-[#00ffaa]/50 bg-[#00ffaa]/[0.07] p-5 flex flex-col justify-between sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-semibold tracking-wider text-[#00ffaa]">
                Remuneración Líquida Mensual (Iron City Credits)
              </span>
              <p className="mt-1 font-mono-hud text-xs text-[#9db4d0]">
                (({weeklyHours} hrs × {SEMESTER_WEEKS}) / {SEMESTER_MONTHS}) = {monthlyPaidHours.toFixed(1)} hrs/mes netas
              </p>
            </div>
            <div className="mt-3 sm:mt-0 font-mono-hud text-3xl sm:text-4xl font-bold text-[#00ffaa] drop-shadow-[0_0_12px_rgba(0,255,170,0.35)]">
              {formatCurrency(monthlyNet)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
