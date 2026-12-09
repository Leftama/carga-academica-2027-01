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
export type SectionFilter =
  | 'ALL'
  | '001D'
  | '002D'
  | '003D'
  | '004D'
  | '006V'
  | 'DOY0101'
  | 'CCY0011';

export const SECTION_FILTERS: { id: SectionFilter; label: string; sublabel: string }[] = [
  { id: 'ALL', label: 'Todas las secciones', sublabel: '32 mód.' },
  { id: '001D', label: '001D', sublabel: 'ISY1101' },
  { id: '002D', label: '002D', sublabel: 'ISY1101' },
  { id: '003D', label: '003D', sublabel: 'ISY1101' },
  { id: '004D', label: '004D', sublabel: 'ISY1101' },
  { id: '006V', label: '006V', sublabel: 'ISY1101' },
  { id: 'DOY0101', label: 'DOY0101', sublabel: 'DevOps' },
  { id: 'CCY0011', label: 'CCY0011', sublabel: 'Cloud' },
];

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

export function getRoomStyle(sala: string): RoomVisualStyle {
  return (
    ROOM_STYLES[sala] ?? {
      id: sala,
      shortLabel: sala,
      hex: '#00f3ff',
      borderClass: 'border-[#00f3ff]/50',
      bgClass: 'bg-[#00f3ff]/10',
      textClass: 'text-[#00f3ff]',
      glowStyle: '0 0 14px rgba(0, 243, 255, 0.2)',
      barClass: 'bg-[#00f3ff]',
    }
  );
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatModulesToHoursLabel(modules: number): string {
  const totalMinutes = modules * 40;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

export function modulesToDecimalHours(modules: number): number {
  return Number(((modules * 40) / 60).toFixed(2));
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
    if (section === 'DOY0101' || section === 'CCY0011') {
      if (block.codigo !== section) return false;
    } else if (block.seccion !== section) {
      return false;
    }
  }
  return true;
}

export interface FlattenedBlock extends ClassBlock {
  id: string;
  dia: string;
}

export function getAllBlocks(): FlattenedBlock[] {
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

  for (const roomKey of Object.keys(ROOM_STYLES)) {
    map.set(roomKey, {
      modules: 0,
      tipo: roomKey === 'ONLINE LINK' ? 'Online' : 'Presencial',
    });
  }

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
