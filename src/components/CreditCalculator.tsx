import React, { useEffect, useState } from 'react';
import { Calculator, Coins, Percent, RotateCcw } from 'lucide-react';
import { modulesToDecimalHours } from '../data/scheduleData';

interface CreditCalculatorProps {
  totalModules: number;
  activeModules: number;
  onSliderTick: () => void;
}

type RateUnit = 'module' | 'hour';
type LoadScope = 'total' | 'filtered';

interface StoredCalcPrefs {
  rateUnit: RateUnit;
  rateAmount: number;
  taxPercent: number;
  weeksPerMonth: number;
  scope: LoadScope;
}

const STORAGE_KEY = 'hw_carga_2027_calc_prefs';

const DEFAULT_PREFS: StoredCalcPrefs = {
  rateUnit: 'hour',
  rateAmount: 22000,
  taxPercent: 14.5,
  weeksPerMonth: 4,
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
  const effectiveHours = modulesToDecimalHours(effectiveModules);
  const unitsPerWeek = prefs.rateUnit === 'module' ? effectiveModules : effectiveHours;

  const weeklyGross = unitsPerWeek * prefs.rateAmount;
  const weeklyTax = weeklyGross * (prefs.taxPercent / 100);
  const weeklyNet = weeklyGross - weeklyTax;

  const monthlyGross = weeklyGross * prefs.weeksPerMonth;
  const monthlyTax = weeklyTax * prefs.weeksPerMonth;
  const monthlyNet = weeklyNet * prefs.weeksPerMonth;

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
            Proyección dinámica de honorarios semanales y mensuales con retención de impuestos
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
              Carga Total ({totalModules}m)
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
              Filtro Activo ({activeModules}m)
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

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-5 lg:col-span-6">
          {/* Unit & Weeks Switch */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#9db4d0] mb-1.5">
                Modalidad de tarifa
              </label>
              <div className="grid grid-cols-2 border border-white/15 bg-[#0b0d17] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => updatePref('rateUnit', 'hour')}
                  className={`py-2 font-semibold transition-colors cursor-pointer ${
                    prefs.rateUnit === 'hour'
                      ? 'bg-[#ffaa00]/20 text-[#ffaa00]'
                      : 'text-[#9db4d0] hover:text-white'
                  }`}
                >
                  Por Hora ($/h)
                </button>
                <button
                  type="button"
                  onClick={() => updatePref('rateUnit', 'module')}
                  className={`py-2 font-semibold transition-colors cursor-pointer ${
                    prefs.rateUnit === 'module'
                      ? 'bg-[#ffaa00]/20 text-[#ffaa00]'
                      : 'text-[#9db4d0] hover:text-white'
                  }`}
                >
                  Por Módulo ($/m)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9db4d0] mb-1.5">
                Semanas por mes
              </label>
              <div className="grid grid-cols-2 border border-white/15 bg-[#0b0d17] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => updatePref('weeksPerMonth', 4)}
                  className={`py-2 font-mono-hud font-semibold transition-colors cursor-pointer ${
                    prefs.weeksPerMonth === 4
                      ? 'bg-[#00f3ff]/20 text-[#00f3ff]'
                      : 'text-[#9db4d0] hover:text-white'
                  }`}
                >
                  4.0 sem
                </button>
                <button
                  type="button"
                  onClick={() => updatePref('weeksPerMonth', 4.33)}
                  className={`py-2 font-mono-hud font-semibold transition-colors cursor-pointer ${
                    prefs.weeksPerMonth === 4.33
                      ? 'bg-[#00f3ff]/20 text-[#00f3ff]'
                      : 'text-[#9db4d0] hover:text-white'
                  }`}
                >
                  4.33 sem
                </button>
              </div>
            </div>
          </div>

          {/* Rate Slider + Numeric Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="rate-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#e6f1ff]"
              >
                <Coins className="h-4 w-4 text-[#00f3ff]" aria-hidden="true" />
                <span>
                  {prefs.rateUnit === 'hour'
                    ? 'Tarifa por Hora Cronológica ($)'
                    : 'Tarifa por Módulo Académico ($)'}
                </span>
              </label>
              <div className="flex items-center border border-[#00f3ff]/40 bg-[#0b0d17] px-2.5 py-1">
                <span className="font-mono-hud text-xs text-[#00f3ff] mr-1">$</span>
                <input
                  id="rate-input"
                  type="number"
                  min={1000}
                  max={100000}
                  step={500}
                  value={prefs.rateAmount}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    updatePref('rateAmount', val);
                  }}
                  className="w-24 bg-transparent font-mono-hud text-sm font-bold text-white text-right focus:outline-none"
                />
              </div>
            </div>

            <input
              type="range"
              aria-label="Control deslizante de tarifa"
              min={5000}
              max={60000}
              step={500}
              value={Math.min(60000, Math.max(5000, prefs.rateAmount))}
              onChange={(e) => {
                onSliderTick();
                updatePref('rateAmount', Number(e.target.value));
              }}
              className="hud-slider w-full"
            />
            <div className="flex justify-between font-mono-hud text-[11px] text-[#7e96b5]">
              <span>$5.000</span>
              <span>Base cálculo: {unitsPerWeek.toFixed(2)} {prefs.rateUnit === 'hour' ? 'hrs/sem' : 'mód/sem'}</span>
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
              <span>Retención estándar honorarios: 14.5%</span>
              <span>35%</span>
            </div>
          </div>
        </div>

        {/* Output Readout Column */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-6">
          <div className="hud-chamfer-sm border border-white/10 bg-[#0c0f1a] p-4 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[#88a0bd]">Ingreso Semanal Bruto</span>
            <div className="mt-2 font-mono-hud text-2xl font-bold text-[#e6f1ff]">
              {formatCurrency(weeklyGross)}
            </div>
            <span className="mt-1 font-mono-hud text-xs text-[#00f3ff]">
              Neto semanal: {formatCurrency(weeklyNet)}
            </span>
          </div>

          <div className="hud-chamfer-sm border border-white/10 bg-[#0c0f1a] p-4 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[#88a0bd]">
              Ingreso Mensual Bruto ({prefs.weeksPerMonth} sem)
            </span>
            <div className="mt-2 font-mono-hud text-2xl font-bold text-[#e6f1ff]">
              {formatCurrency(monthlyGross)}
            </div>
            <span className="mt-1 font-mono-hud text-xs text-[#ffaa00]">
              Retención ({prefs.taxPercent.toFixed(2)}%): -{formatCurrency(monthlyTax)}
            </span>
          </div>

          <div className="hud-chamfer-tl-br sm:col-span-2 border border-[#00ffaa]/50 bg-[#00ffaa]/[0.07] p-5 flex flex-col justify-between sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-semibold tracking-wider text-[#00ffaa]">
                Ingreso Mensual Neto (Iron City Credits)
              </span>
              <p className="mt-1 text-xs text-[#9db4d0]">
                Calculado sobre {effectiveModules} módulos ({effectiveHours.toFixed(2)} hrs/sem)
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
