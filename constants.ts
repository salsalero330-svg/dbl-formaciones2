import { TagOption } from './types';

export const POPULAR_TAGS: TagOption[] = [
  { id: 'saiyan', label: 'Saiyan' },
  { id: 'hybrid_saiyan', label: 'Hybrid Saiyan' },
  { id: 'fusion_warrior', label: 'Fusion Warrior' },
  { id: 'god_ki', label: 'God Ki' },
  { id: 'future', label: 'Future' },
  { id: 'regeneration', label: 'Regeneration' },
  { id: 'android', label: 'Android' },
  { id: 'lineage_of_evil', label: 'Lineage of Evil' },
  { id: 'universe_rep', label: 'Universe Rep' },
  { id: 'gt', label: 'GT' },
  { id: 'movies', label: 'Sagas From The Movies' },
  { id: 'powerful_opponent', label: 'Powerful Opponent' },
];

export const ELEMENT_STYLES = {
  RED: {
    background: 'bg-gradient-to-br from-red-600 to-red-400',
    text: 'text-white',
    border: 'border-red-500',
    glow: 'shadow-[0_0_20px_rgba(239,68,68,0.5)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.8)]',
    badge: 'bg-red-600'
  },
  YEL: {
    background: 'bg-gradient-to-br from-yellow-500 to-yellow-300',
    text: 'text-gray-900',
    border: 'border-yellow-400',
    glow: 'shadow-[0_0_20px_rgba(250,204,21,0.5)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(250,204,21,0.8)]',
    badge: 'bg-yellow-500'
  },
  PUR: {
    background: 'bg-gradient-to-br from-purple-600 to-purple-400',
    text: 'text-white',
    border: 'border-purple-500',
    glow: 'shadow-[0_0_20px_rgba(168,85,247,0.5)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.8)]',
    badge: 'bg-purple-600'
  },
  GRN: {
    background: 'bg-gradient-to-br from-green-600 to-green-400',
    text: 'text-white',
    border: 'border-green-500',
    glow: 'shadow-[0_0_20px_rgba(34,197,94,0.5)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.8)]',
    badge: 'bg-green-600'
  },
  BLU: {
    background: 'bg-gradient-to-br from-blue-600 to-blue-400',
    text: 'text-white',
    border: 'border-blue-500',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.5)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.8)]',
    badge: 'bg-blue-600'
  },
  LGT: {
    background: 'bg-gradient-to-br from-slate-200 to-white',
    text: 'text-gray-800',
    border: 'border-slate-300',
    glow: 'shadow-[0_0_20px_rgba(226,232,240,0.7)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(226,232,240,0.9)]',
    badge: 'bg-slate-200'
  },
  DRK: {
    background: 'bg-gradient-to-br from-slate-900 to-slate-700',
    text: 'text-white',
    border: 'border-slate-600',
    glow: 'shadow-[0_0_20px_rgba(31,41,55,0.8)]',
    hoverGlow: 'hover:shadow-[0_0_30px_rgba(31,41,55,1)]',
    badge: 'bg-slate-900'
  }
} as const;

export type ElementKey = keyof typeof ELEMENT_STYLES;

export const ELEMENT_INFO = {
  RED: { name: 'Rojo', strongAgainst: 'YEL', weakAgainst: 'BLU' },
  YEL: { name: 'Amarillo', strongAgainst: 'PUR', weakAgainst: 'RED' },
  PUR: { name: 'Púrpura', strongAgainst: 'GRN', weakAgainst: 'YEL' },
  GRN: { name: 'Verde', strongAgainst: 'BLU', weakAgainst: 'PUR' },
  BLU: { name: 'Azul', strongAgainst: 'RED', weakAgainst: 'GRN' },
  LGT: { name: 'Luz', strongAgainst: 'DRK', weakAgainst: 'Ninguno' },
  DRK: { name: 'Oscuro', strongAgainst: 'Todos', weakAgainst: 'LGT' }
} as const;