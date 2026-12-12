export type ModalityType = 'Presencial' | 'Online';

export interface ClassBlock {
  inicio: string;
  fin: string;
  modulos: number;
  codigo: string;
  seccion: string;
  nombre: string;
  sala: string;
  tipo: ModalityType;
}

export interface DaySchedule {
  dia: string;
  bloques: ClassBlock[];
}

export interface AcademicDataset {
  periodo: string;
  horas_semanales_totales: number;
  modulos_totales: number;
  clases: DaySchedule[];
}

export interface FlattenedBlock extends ClassBlock {
  id: string;
  dia: string;
}

export const SCHEDULE_DATA: AcademicDataset = {
  periodo: '2027-01',
  horas_semanales_totales: 21.33,
  modulos_totales: 32,
  clases: [
    {
      dia: 'Lunes',
      bloques: [
        {
          inicio: '08:31',
          fin: '10:40',
          modulos: 3,
          codigo: 'ISY1101',
          seccion: '003D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-415 LABPC',
          tipo: 'Presencial',
        },
        {
          inicio: '11:31',
          fin: '13:40',
          modulos: 3,
          codigo: 'ISY1101',
          seccion: '004D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-522 LABPC',
          tipo: 'Presencial',
        },
        {
          inicio: '16:01',
          fin: '18:50',
          modulos: 4,
          codigo: 'DOY0101',
          seccion: 'ONLINE',
          nombre: 'Ingeniería DevOps',
          sala: 'ONLINE LINK',
          tipo: 'Online',
        },
        {
          inicio: '19:01',
          fin: '20:20',
          modulos: 2,
          codigo: 'ISY1101',
          seccion: '006V',
          nombre: 'Introducción a la Programación',
          sala: 'PN-433 LABPC',
          tipo: 'Presencial',
        },
      ],
    },
    {
      dia: 'Martes',
      bloques: [
        {
          inicio: '08:31',
          fin: '10:40',
          modulos: 3,
          codigo: 'ISY1101',
          seccion: '001D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-644 LABPC',
          tipo: 'Presencial',
        },
        {
          inicio: '10:41',
          fin: '12:10',
          modulos: 2,
          codigo: 'ISY1101',
          seccion: '002D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-644 LABPC',
          tipo: 'Presencial',
        },
        {
          inicio: '16:41',
          fin: '18:50',
          modulos: 3,
          codigo: 'CCY0011',
          seccion: 'ONLINE',
          nombre: 'Infraestructura Cloud',
          sala: 'ONLINE LINK',
          tipo: 'Online',
        },
        {
          inicio: '19:01',
          fin: '21:10',
          modulos: 3,
          codigo: 'ISY1101',
          seccion: '006V',
          nombre: 'Introducción a la Programación',
          sala: 'PN-433 LABPC',
          tipo: 'Presencial',
        },
      ],
    },
    {
      dia: 'Miércoles',
      bloques: [
        {
          inicio: '08:31',
          fin: '10:40',
          modulos: 3,
          codigo: 'ISY1101',
          seccion: '002D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-415 LABPC',
          tipo: 'Presencial',
        },
        {
          inicio: '11:31',
          fin: '12:50',
          modulos: 2,
          codigo: 'ISY1101',
          seccion: '004D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-415 LABPC',
          tipo: 'Presencial',
        },
      ],
    },
    {
      dia: 'Jueves',
      bloques: [
        {
          inicio: '08:31',
          fin: '09:50',
          modulos: 2,
          codigo: 'ISY1101',
          seccion: '003D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-415 LABPC',
          tipo: 'Presencial',
        },
        {
          inicio: '10:01',
          fin: '11:20',
          modulos: 2,
          codigo: 'ISY1101',
          seccion: '001D',
          nombre: 'Introducción a la Programación',
          sala: 'PN-644 LABPC',
          tipo: 'Presencial',
        },
      ],
    },
  ],
};

export const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'] as const;

export type ModalityFilter = 'ALL' | 'Presencial' | 'Online';
export type SectionFilter = string;

export interface SectionFilterOption {
  id: string;
  label: string;
  sublabel: string;
  isOnline?: boolean;
}

export interface RoomVisualStyle {
  id: string;
  shortLabel: string;
  hex: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
  glowStyle: string;
  barClass: string;
}

export const ROOM_STYLES: Record<string, RoomVisualStyle> = {
  'PN-415 LABPC': {
    id: 'PN-415 LABPC',
    shortLabel: 'PN-415',
    hex: '#00f3ff',
    borderClass: 'border-[#00f3ff]/55 hover:border-[#00f3ff]',
    bgClass: 'bg-[#00f3ff]/[0.09]',
    textClass: 'text-[#00f3ff]',
    glowStyle: '0 0 18px rgba(0, 243, 255, 0.22)',
    barClass: 'bg-[#00f3ff]',
  },
  'PN-644 LABPC': {
    id: 'PN-644 LABPC',
    shortLabel: 'PN-644',
    hex: '#00ffaa',
    borderClass: 'border-[#00ffaa]/55 hover:border-[#00ffaa]',
    bgClass: 'bg-[#00ffaa]/[0.09]',
    textClass: 'text-[#00ffaa]',
    glowStyle: '0 0 18px rgba(0, 255, 170, 0.2)',
    barClass: 'bg-[#00ffaa]',
  },
  'ONLINE LINK': {
    id: 'ONLINE LINK',
    shortLabel: 'ONLINE',
    hex: '#ff0055',
    borderClass: 'border-[#ff0055]/60 hover:border-[#ff0055]',
    bgClass: 'bg-[#ff0055]/[0.10]',
    textClass: 'text-[#ff3377]',
    glowStyle: '0 0 18px rgba(255, 0, 85, 0.22)',
    barClass: 'bg-[#ff0055]',
  },
  'PN-433 LABPC': {
    id: 'PN-433 LABPC',
    shortLabel: 'PN-433',
    hex: '#ffaa00',
    borderClass: 'border-[#ffaa00]/55 hover:border-[#ffaa00]',
    bgClass: 'bg-[#ffaa00]/[0.09]',
    textClass: 'text-[#ffaa00]',
    glowStyle: '0 0 18px rgba(255, 170, 0, 0.2)',
    barClass: 'bg-[#ffaa00]',
  },
  'PN-522 LABPC': {
    id: 'PN-522 LABPC',
    shortLabel: 'PN-522',
    hex: '#4d88ff',
    borderClass: 'border-[#4d88ff]/60 hover:border-[#4d88ff]',
    bgClass: 'bg-[#4d88ff]/[0.10]',
    textClass: 'text-[#70a2ff]',
    glowStyle: '0 0 18px rgba(77, 136, 255, 0.22)',
    barClass: 'bg-[#4d88ff]',
  },
};

const FALLBACK_PALETTE: RoomVisualStyle[] = [
  {
    id: 'CUSTOM-1',
    shortLabel: 'CUSTOM',
    hex: '#c084fc',
    borderClass: 'border-[#c084fc]/55 hover:border-[#c084fc]',
    bgClass: 'bg-[#c084fc]/[0.10]',
    textClass: 'text-[#d8b4fe]',
    glowStyle: '0 0 18px rgba(192, 132, 252, 0.22)',
    barClass: 'bg-[#c084fc]',
  },
  {
    id: 'CUSTOM-2',
    shortLabel: 'CUSTOM',
    hex: '#38bdf8',
    borderClass: 'border-[#38bdf8]/55 hover:border-[#38bdf8]',
    bgClass: 'bg-[#38bdf8]/[0.10]',
    textClass: 'text-[#7dd3fc]',
    glowStyle: '0 0 18px rgba(56, 189, 248, 0.22)',
    barClass: 'bg-[#38bdf8]',
  },
  {
    id: 'CUSTOM-3',
    shortLabel: 'CUSTOM',
    hex: '#fb7185',
    borderClass: 'border-[#fb7185]/55 hover:border-[#fb7185]',
    bgClass: 'bg-[#fb7185]/[0.10]',
    textClass: 'text-[#fda4af]',
    glowStyle: '0 0 18px rgba(251, 113, 133, 0.22)',
    barClass: 'bg-[#fb7185]',
  },
];

export function getRoomStyle(sala: string): RoomVisualStyle {
  if (ROOM_STYLES[sala]) return ROOM_STYLES[sala];
  let hash = 0;
  for (let i = 0; i < sala.length; i += 1) {
    hash = (hash * 31 + sala.charCodeAt(i)) >>> 0;
  }
  const base = FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
  return {
    ...base,
    id: sala,
    shortLabel: sala.split(' ')[0] || sala,
  };
}

export interface NeonSectionStyle {
  key: string;
  label: string;
  hex: string;
  textHex: string;
  bgRgba: string;
  borderRgba: string;
  glowStyle: string;
}

const NEON_FLUOR_SWATCHES: Omit<NeonSectionStyle, 'key' | 'label'>[] = [
  {
    // Cian Neón
    hex: '#00f3ff',
    textHex: '#5cf8ff',
    bgRgba: 'rgba(0, 243, 255, 0.11)',
    borderRgba: 'rgba(0, 243, 255, 0.65)',
    glowStyle: '0 0 18px rgba(0, 243, 255, 0.24)',
  },
  {
    // Verde Flúor Plasma
    hex: '#00ffaa',
    textHex: '#4dffbe',
    bgRgba: 'rgba(0, 255, 170, 0.11)',
    borderRgba: 'rgba(0, 255, 170, 0.65)',
    glowStyle: '0 0 18px rgba(0, 255, 170, 0.22)',
  },
  {
    // Amarillo Láser Flúor
    hex: '#e5ff00',
    textHex: '#eeff4d',
    bgRgba: 'rgba(229, 255, 0, 0.10)',
    borderRgba: 'rgba(229, 255, 0, 0.65)',
    glowStyle: '0 0 18px rgba(229, 255, 0, 0.20)',
  },
  {
    // Ámbar / Naranja Chatarra Neón
    hex: '#ffaa00',
    textHex: '#ffc247',
    bgRgba: 'rgba(255, 170, 0, 0.11)',
    borderRgba: 'rgba(255, 170, 0, 0.65)',
    glowStyle: '0 0 18px rgba(255, 170, 0, 0.22)',
  },
  {
    // Azul Eléctrico Neón
    hex: '#3b8bff',
    textHex: '#75b0ff',
    bgRgba: 'rgba(59, 139, 255, 0.13)',
    borderRgba: 'rgba(59, 139, 255, 0.70)',
    glowStyle: '0 0 18px rgba(59, 139, 255, 0.24)',
  },
  {
    // Magenta Motorball Flúor
    hex: '#ff0055',
    textHex: '#ff4d88',
    bgRgba: 'rgba(255, 0, 85, 0.12)',
    borderRgba: 'rgba(255, 0, 85, 0.70)',
    glowStyle: '0 0 18px rgba(255, 0, 85, 0.25)',
  },
  {
    // Ultravioleta Neón
    hex: '#c84bff',
    textHex: '#dc8aff',
    bgRgba: 'rgba(200, 75, 255, 0.12)',
    borderRgba: 'rgba(200, 75, 255, 0.68)',
    glowStyle: '0 0 18px rgba(200, 75, 255, 0.24)',
  },
  {
    // Lima Flúor
    hex: '#39ff14',
    textHex: '#73ff59',
    bgRgba: 'rgba(57, 255, 20, 0.10)',
    borderRgba: 'rgba(57, 255, 20, 0.65)',
    glowStyle: '0 0 18px rgba(57, 255, 20, 0.22)',
  },
  {
    // Naranja Flúor
    hex: '#ff5e00',
    textHex: '#ff8a47',
    bgRgba: 'rgba(255, 94, 0, 0.12)',
    borderRgba: 'rgba(255, 94, 0, 0.68)',
    glowStyle: '0 0 18px rgba(255, 94, 0, 0.24)',
  },
  {
    // Rosa Láser
    hex: '#ff2ad4',
    textHex: '#ff70e2',
    bgRgba: 'rgba(255, 42, 212, 0.11)',
    borderRgba: 'rgba(255, 42, 212, 0.68)',
    glowStyle: '0 0 18px rgba(255, 42, 212, 0.24)',
  },
];

export const SECTION_COLOR_INDEX: Record<string, number> = {
  '001D': 0,
  '002D': 1,
  '003D': 2,
  '004D': 3,
  '006V': 4,
  DOY0101: 5,
  CCY0011: 6,
};

export function getSectionStyle(
  blockOrKey: (Pick<ClassBlock, 'codigo' | 'seccion'> & { nombre?: string }) | string,
): NeonSectionStyle {
  const key =
    typeof blockOrKey === 'string'
      ? blockOrKey.toUpperCase()
      : getSectionKey(blockOrKey).toUpperCase();

  const label =
    typeof blockOrKey === 'string'
      ? key
      : blockOrKey.seccion.toUpperCase() === 'ONLINE'
        ? `${blockOrKey.codigo}${blockOrKey.nombre ? ` · ${blockOrKey.nombre}` : ''}`
        : `${blockOrKey.codigo} · ${blockOrKey.seccion}`;

  if (key in SECTION_COLOR_INDEX) {
    const swatch = NEON_FLUOR_SWATCHES[SECTION_COLOR_INDEX[key]];
    return { key, label, ...swatch };
  }

  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const swatch = NEON_FLUOR_SWATCHES[hash % NEON_FLUOR_SWATCHES.length];
  return { key, label, ...swatch };
}

export function getDistinctSectionStyles(blocks: FlattenedBlock[]): NeonSectionStyle[] {
  const seen = new Map<string, NeonSectionStyle>();
  for (const b of blocks) {
    const key = getSectionKey(b).toUpperCase();
    if (!seen.has(key)) {
      seen.set(key, getSectionStyle(b));
    }
  }
  return Array.from(seen.values());
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function computeSuggestedEndTime(startHHMM: string, modulos: number): string {
  const start = timeToMinutes(startHHMM);
  const breakBonus = modulos >= 3 ? 10 : 0;
  const duration = Math.max(30, modulos * 40 + breakBonus - 1);
  return minutesToTime(start + duration);
}

export const MAX_WEEKLY_HOURS = 40;
export const SEMESTER_WEEKS = 19;
export const SEMESTER_MONTHS = 5;
export const MONTHLY_LIQUIDATION_FACTOR = SEMESTER_WEEKS / SEMESTER_MONTHS; // 3.8

export function formatModulesToHoursLabel(modules: number): string {
  const totalMinutes = modules * 40;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

// Regla oficial: 1 módulo de 40 min equivale a 1 hora cronológica (60 min) pagada
export function modulesToPaidHours(modules: number): number {
  return modules;
}

export function computeSemesterHours(weeklyHours: number): number {
  return weeklyHours * SEMESTER_WEEKS;
}

export function computeMonthlyPaidHours(weeklyHours: number): number {
  return Number(((weeklyHours * SEMESTER_WEEKS) / SEMESTER_MONTHS).toFixed(1));
}

export function modulesToDecimalHours(modules: number): number {
  return modulesToPaidHours(modules);
}

export function getSectionKey(block: Pick<ClassBlock, 'codigo' | 'seccion'>): string {
  return block.seccion.toUpperCase() === 'ONLINE' ? block.codigo : block.seccion;
}

export function matchesFilter(
  block: ClassBlock,
  modality: ModalityFilter,
  section: SectionFilter,
  room: string | null,
): boolean {
  if (modality !== 'ALL' && block.tipo !== modality) return false;
  if (room && block.sala !== room) return false;
  if (section !== 'ALL') {
    const key = getSectionKey(block);
    if (
      key.toUpperCase() !== section.toUpperCase() &&
      block.codigo.toUpperCase() !== section.toUpperCase() &&
      block.seccion.toUpperCase() !== section.toUpperCase()
    ) {
      return false;
    }
  }
  return true;
}

export function getInitialBlocks(): FlattenedBlock[] {
  const list: FlattenedBlock[] = [];
  for (const day of SCHEDULE_DATA.clases) {
    day.bloques.forEach((b, idx) => {
      list.push({
        ...b,
        dia: day.dia,
        id: `${day.dia}-${b.codigo}-${b.seccion}-${b.inicio}-${idx}`,
      });
    });
  }
  return list;
}

export function buildDynamicSectionFilters(blocks: FlattenedBlock[]): SectionFilterOption[] {
  const totalMods = blocks.reduce((acc, b) => acc + b.modulos, 0);
  const map = new Map<string, SectionFilterOption>();

  for (const b of blocks) {
    const key = getSectionKey(b);
    if (!map.has(key)) {
      map.set(key, {
        id: key,
        label: key,
        sublabel: b.seccion.toUpperCase() === 'ONLINE' ? b.nombre.split(' ').slice(-1)[0] || 'Online' : b.codigo,
        isOnline: b.tipo === 'Online',
      });
    }
  }

  return [
    { id: 'ALL', label: 'Todas las secciones', sublabel: `${totalMods} mód.` },
    ...Array.from(map.values()),
  ];
}

export function getDistinctRooms(blocks: FlattenedBlock[]): RoomVisualStyle[] {
  const rooms = new Set<string>(blocks.map((b) => b.sala));
  return Array.from(rooms).map((r) => getRoomStyle(r));
}

export interface RoomOccupancyStat {
  sala: string;
  shortLabel: string;
  modules: number;
  percentage: number;
  hoursLabel: string;
  tipo: ModalityType;
  style: RoomVisualStyle;
}

export function computeRoomStats(blocks: FlattenedBlock[], denominatorModules: number): RoomOccupancyStat[] {
  const map = new Map<string, { modules: number; tipo: ModalityType }>();

  for (const block of blocks) {
    const existing = map.get(block.sala);
    if (existing) {
      existing.modules += block.modulos;
    } else {
      map.set(block.sala, { modules: block.modulos, tipo: block.tipo });
    }
  }

  const denom = denominatorModules > 0 ? denominatorModules : 1;

  return Array.from(map.entries())
    .map(([sala, info]) => {
      const style = getRoomStyle(sala);
      return {
        sala,
        shortLabel: style.shortLabel,
        modules: info.modules,
        percentage: Number(((info.modules / denom) * 100).toFixed(1)),
        hoursLabel: formatModulesToHoursLabel(info.modules),
        tipo: info.tipo,
        style,
      };
    })
    .sort((a, b) => b.modules - a.modules);
}
