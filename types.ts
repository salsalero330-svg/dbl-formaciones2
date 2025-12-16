import { z } from 'zod';

// Preprocesadores para normalizar entradas de la IA

// Normalizar Elementos (Soporte Español/Inglés)
const normalizeElement = (val: unknown) => {
  const s = String(val).toUpperCase().trim();
  // Mapeos
  if (s === 'ROJO' || s === 'RED') return 'RED';
  if (s === 'AMARILLO' || s === 'YELLOW' || s === 'YEL') return 'YEL';
  if (s === 'MORADO' || s === 'PÚRPURA' || s === 'PURPLE' || s === 'PUR') return 'PUR';
  if (s === 'VERDE' || s === 'GREEN' || s === 'GRN') return 'GRN';
  if (s === 'AZUL' || s === 'BLUE' || s === 'BLU') return 'BLU';
  if (s === 'LUZ' || s === 'CLARO' || s === 'LIGHT' || s === 'LGT') return 'LGT';
  if (s === 'OSCURO' || s === 'DARK' || s === 'DRK') return 'DRK';
  
  // Si la IA devuelve algo como "Element: RED", intentamos limpiar
  return s.replace('ELEMENT:', '').trim();
};

// Normalizar Roles (Soporte Español/Inglés y sinónimos)
const normalizeRole = (val: unknown) => {
  let str = String(val).toLowerCase().trim();
  
  // Mapeo de términos incorrectos comunes a roles oficiales de DBL
  if (str === 'versatile') return 'Support'; // Versatile suele implicar utilidad -> Support
  if (str === 'attacker') return 'Melee';
  if (str === 'tank') return 'Defense';
  if (str === 'blast') return 'Ranged';
  if (str === 'strike') return 'Melee';
  if (str === 'assist') return 'Support';
  
  // Mapeos en Español (Corrección específica para "Defensa", "Apoyo", etc.)
  if (str === 'defensa') return 'Defense';
  if (str === 'apoyo') return 'Support';
  if (str === 'soporte') return 'Support';
  if (str === 'cuerpo a cuerpo') return 'Melee';
  if (str === 'físico') return 'Melee';
  if (str === 'distancia') return 'Ranged';
  if (str === 'rango') return 'Ranged';
  if (str === 'ataque') return 'Melee'; // Generalmente se asocia a Melee/Strike si no especifica Blast

  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Normalizar Rarezas
const normalizeRarity = (val: unknown) => {
  const s = String(val).toUpperCase().trim();
  if (s.includes('LIMITED') || s === 'LL') return 'LEGENDS LIMITED';
  if (s === 'CHISPA') return 'SPARKING';
  if (s === 'EXTREMO') return 'EXTREME';
  if (s === 'HEROE' || s === 'HÉROE') return 'HERO';
  return s;
};

// Helper para normalizar tipos de equipamiento
const normalizeEquipmentType = (val: unknown) => {
  const s = String(val).toLowerCase().trim();
  if (s.includes('awakened') || s.includes('despertado')) return 'Awakened';
  if (s.includes('platinum') || s.includes('platino')) return 'Platinum';
  if (s.includes('unique') || s.includes('único') || s.includes('unico')) return 'Unique';
  if (s.includes('gold') || s.includes('oro') || s.includes('dorado')) return 'Gold';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const ElementEnum = z.preprocess(
  normalizeElement, 
  z.enum(['RED', 'YEL', 'PUR', 'GRN', 'BLU', 'LGT', 'DRK'])
);
export type ElementType = z.infer<typeof ElementEnum>;

export const BattleRoleEnum = z.preprocess(
  normalizeRole,
  z.enum(['Melee', 'Ranged', 'Defense', 'Support'])
);
export type BattleRole = z.infer<typeof BattleRoleEnum>;

export const RarityEnum = z.preprocess(
  normalizeRarity,
  z.enum(['ULTRA', 'LEGENDS LIMITED', 'SPARKING', 'EXTREME', 'HERO'])
);
export type CharacterRarity = z.infer<typeof RarityEnum>;

export const CharacterSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  rarity: RarityEnum,
  title: z.string().nullish().or(z.literal('')), 
  element: ElementEnum,
  role: BattleRoleEnum,
  zAbility: z.string(),
  reason: z.string(),
  zenkaiAwakened: z.boolean().nullish(),
  characterId: z.string().nullish(), // EJ: DBL48-01S (Crucial para enlaces exactos)
  characterUrl: z.string().nullish(),
  // Campo nuevo para el color visual identificado por la IA
  colorHex: z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Debe ser un código HEX válido").nullish(),
  position: z.preprocess(
    (val) => val ? String(val).toUpperCase() : undefined,
    z.enum(['CORE', 'BENCH']).nullish()
  )
});

export type Character = z.infer<typeof CharacterSchema>;

export const TeamFormationSchema = z.object({
  teamName: z.string().min(1, 'El nombre del equipo es requerido'),
  coreStrategy: z.string().min(10, 'La estrategia debe tener al menos 10 caracteres'),
  // Permitimos string, number o null para evitar errores de validación si la IA falla levemente
  abilityBonus: z.union([z.string(), z.number()]).nullish().transform(val => {
    if (val === null || val === undefined) return "N/A";
    return String(val).includes('%') ? String(val) : `${val}%`;
  }), 
  members: z.array(CharacterSchema).length(6, 'Debe haber exactamente 6 miembros'),
});

export type TeamFormation = z.infer<typeof TeamFormationSchema> & {
  sources?: { title: string; uri: string }[];
};

// --- Tipos para Equipamiento ---

export const EquipmentSchema = z.object({
  name: z.string(),
  type: z.preprocess(
    normalizeEquipmentType,
    z.enum(['Gold', 'Unique', 'Platinum', 'Awakened'])
  ),
  slots: z.array(z.string()).min(3).max(4), // Ahora permitimos 3 o 4 slots
  whereToGet: z.string(), // Ej: "Ultimate Equip Collection / Exchange Shop"
  reason: z.string(), // Por qué es bueno para este personaje
  imageUrl: z.string().nullish(), // URL directa si la encuentra
  equipmentId: z.string().nullish(), // ID numérico para construir la URL (ej: "1532")
});

export type Equipment = z.infer<typeof EquipmentSchema>;

export const CharacterEquipmentResultSchema = z.object({
  characterName: z.string(),
  bestEquipments: z.array(EquipmentSchema).length(3, 'Deben ser exactamente 3 equipamientos'),
  tips: z.string().nullish(),
});

export type CharacterEquipmentResult = z.infer<typeof CharacterEquipmentResultSchema> & {
    sources?: { title: string; uri: string }[];
};

// --- Tipos para Supporters (DBL-SUP) ---

export const SupportMemorySchema = z.object({
  name: z.string(),
  tags: z.string(), // Etiquetas requeridas o "Supporter"
  description: z.string(), // Resumen de Activation Conditions / Target
  effects: z.object({
    lvl_1_29: z.string(), // Efectos Niveles 1-29
    lvl_30_59: z.string(), // Efectos Niveles 30-59
    lvl_60_98: z.string(), // Efectos Niveles 60-98
    lvl_99: z.string(),   // Efectos MAX (Nivel 99)
  }),
  imageUrl: z.string().nullish(),
});

export type SupportMemory = z.infer<typeof SupportMemorySchema>;

export const SupportMemoryResultSchema = z.object({
  query: z.string(),
  supports: z.array(SupportMemorySchema),
});

export type SupportMemoryResult = z.infer<typeof SupportMemoryResultSchema> & {
  sources?: { title: string; uri: string }[];
};

export interface TagOption {
  id: string;
  label: string;
}

// Función helper para validar
export function validateTeamFormation(data: unknown): TeamFormation {
  try {
    return TeamFormationSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
      throw new Error(`Datos inválidos de la IA: ${errorMessages}`);
    }
    throw error;
  }
}

export function validateEquipmentResult(data: unknown): CharacterEquipmentResult {
  try {
    return CharacterEquipmentResultSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
      throw new Error(`Datos de equipamiento inválidos: ${errorMessages}`);
    }
    throw error;
  }
}

export function validateSupportMemoryResult(data: unknown): SupportMemoryResult {
  try {
    return SupportMemoryResultSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
       const errorMessages = error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
      throw new Error(`Datos de support inválidos: ${errorMessages}`);
    }
    throw error;
  }
}