import { GoogleGenAI } from "@google/genai";
import { 
  TeamFormation, validateTeamFormation, 
  CharacterEquipmentResult, validateEquipmentResult,
  SupportMemoryResult, validateSupportMemoryResult 
} from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Estructura esperada alineada con el informe (zAbility, role, url, id)
const expectedTeamStructure = {
  teamName: "Nombre Creativo del Equipo",
  coreStrategy: "Estrategia detallada basada en Tier List y estadísticas...",
  abilityBonus: "4200%",
  members: [
    {
      name: "Nombre Personaje",
      rarity: "ULTRA | LEGENDS LIMITED | SPARKING",
      title: "Título o Epíteto",
      element: "RED",
      role: "Melee",
      zAbility: "Descripción habilidad Z (+30% Strike Atk...)",
      reason: "Tier Z actual. Stats ofensivos > 280k. Kit con...",
      zenkaiAwakened: true,
      characterId: "DBL48-01S",
      characterUrl: "https://dblegends.net/character/...",
      colorHex: "#FF4500", // Color visual representativo (ej: Naranja para Goku, Morado para Freezer)
      position: "CORE"
    }
  ]
};

const expectedEquipmentStructure = {
  characterName: "Nombre completo del personaje",
  bestEquipments: [
    {
      name: "Nombre exacto del equipamiento",
      type: "Platinum | Awakened | Unique | Gold",
      slots: [
        "Slot 1: Base Health +12.50% & Strike Def +15.00%",
        "Slot 2: Special Move Damage +10.00%",
        "Slot 3: Strike Atk +35.00% (Requiere Slot Rojo)",
        "Slot 4: (Opcional, SOLO si es Ultra Unique) Ultimate Dmg +15%"
      ],
      whereToGet: "Z Medal Shop / Evento Original Series",
      reason: "Es el BiS (Best in Slot) porque maximiza su daño único...",
      imageUrl: "https://legends.dbz.space/Img/equipment/1234.png",
      equipmentId: "1234"
    }
  ],
  tips: "Consejos extra sobre re-upgrade o prioridades."
};

const expectedSupportStructure = {
  query: "Busqueda realizada",
  supports: [
    {
      name: "Nombre del Supporter (Ej: God of Destruction Belmod)",
      tags: "Etiqueta requerida (Ej: Universe Rep / God Ki)",
      description: "Resumen de Condiciones de Activación y Target.",
      imageUrl: "URL opcional",
      effects: {
        lvl_1_29: "Efecto Nivel 1-29",
        lvl_30_59: "Efecto Nivel 30-59",
        lvl_60_98: "Efecto Nivel 60-98",
        lvl_99: "Efecto Nivel 99 (MAX)"
      }
    }
  ]
};

// Helper para limpiar JSON de respuestas con Markdown
const cleanAndParseJSON = (text: string) => {
  if (!text) return {};
  
  // Eliminar bloques de código markdown si existen
  let cleanText = text.replace(/```json/g, '').replace(/```/g, '');
  
  // Buscar el primer '{' y el último '}'
  const firstBrace = cleanText.indexOf('{');
  const lastBrace = cleanText.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
    cleanText = cleanText.substring(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse cleaned JSON:", cleanText);
    throw new Error("Formato de respuesta inválido de la IA.");
  }
};

export const generateTeamFormation = async (
  tag: string,
  extraInstructions: string = ""
): Promise<TeamFormation> => {
  const model = "gemini-2.5-flash";
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });
  
  // Prompt actualizado: Prioridad a Objetividad, Stats, Recencia, TIER LIST y VISUAL IDENTIFICATION
  const prompt = `
    ROL: Eres un analista técnico de Dragon Ball Legends (DBL Architect).
    TAREA: Diseñar la formación más fuerte para: "${tag}".

    ${extraInstructions ? `RESTRICCIONES Y CONTEXTO ADICIONAL DEL USUARIO: "${extraInstructions}"` : ""}

    INSTRUCCIONES DE RESPUESTA:
    1. Genera un JSON con la estructura solicitada.
    2. Asegúrate de incluir TODOS los campos requeridos.
    3. **IMPORTANTE**: Usa valores técnicos en INGLÉS para 'role' (Melee, Ranged, Defense, Support) y 'element' (RED, YEL, PUR, GRN, BLU), aunque la descripción esté en español.
    
    FASE 1 - INVESTIGACIÓN (TIER LIST ${currentMonth} ${currentYear}):
    - Selecciona personajes Top Tier que encajen en "${tag}".
    - Sinergia de Z Abilities y Zenkai Boosts.
    - Si el usuario añadió restricciones, cúmplelas estrictamente.

    FASE 2 - VISIÓN Y ESTÉTICA (Gemini 2.5 Vision Knowledge):
    - Para cada personaje, utiliza tu conocimiento visual del modelo (color del Gi, Aura, Piel) para determinar un 'colorHex' representativo.
    - NO uses simplemente el color del Elemento.
    - Ejemplos: 
      * Goku SSJ4 -> #D94444 (Pelaje Rojo/Rosa)
      * Golden Frieza -> #FFD700 (Dorado)
      * Ultra UI Goku -> #E0E0E0 (Plata/Blanco)
      * Broly -> #44AA44 (Verde) o #8844FF (Morado)

    FASE 3 - SALIDA JSON (6 Miembros):
    Estructura exacta a devolver:
    ${JSON.stringify(expectedTeamStructure, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("La IA no generó una respuesta de texto válida.");
    }
    
    const parsedData = cleanAndParseJSON(text);

    // Validación estricta con Zod
    const validatedData = validateTeamFormation(parsedData);

    // Extraer Fuentes de Google Search
    const sources: { title: string; uri: string }[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || "Fuente Web",
            uri: chunk.web.uri
          });
        }
      });
    }

    if (sources.length === 0) {
      sources.push({ title: "DBL Legends Meta & Tier List", uri: "https://dblegends.net/" });
      sources.push({ title: "Legends DBZ Space", uri: "https://legends.dbz.space/" });
    }

    return {
      ...validatedData,
      sources: sources
    };

  } catch (error) {
    console.error("Error generating team:", error);
    if (error instanceof Error && error.message.includes("Datos inválidos")) {
         throw new Error(`Error de formato: ${error.message}`);
    }
    throw error;
  }
};

export const generateCharacterEquipment = async (characterName: string): Promise<CharacterEquipmentResult> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    ROL: Eres un experto en "Builds" de Dragon Ball Legends.
    TAREA: Recomendar los 3 MEJORES equipamientos (BiS) para: "${characterName}".

    OBJETIVO: Obtener datos numéricos precisos de los equipamientos usando Google Search si es necesario.

    INSTRUCCIONES:
    1. Identifica los 3 mejores equipamientos.
    2. REGLA DE SLOTS:
       - **Equipamiento Único ULTRA** (Solo para personajes ULTRA): DEBE tener 4 Slots.
       - **Otros**: DEBEN tener 3 Slots.
    3. DATOS NUMÉRICOS:
       - Busca los valores MÁXIMOS reales (ej: "+35.00%"). Evita "+XX%".
    
    FORMATO DE RESPUESTA:
    Devuelve un objeto JSON válido con esta estructura:
    ${JSON.stringify(expectedEquipmentStructure, null, 2)}
  `;

  try {
     const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) {
      // Intento de diagnóstico si no hay texto
      if (response.candidates?.[0]?.finishReason) {
         console.warn("Finish reason:", response.candidates[0].finishReason);
      }
      throw new Error("Respuesta vacía de la IA. Por favor intenta de nuevo.");
    }

    const parsedData = cleanAndParseJSON(text);
    const validatedData = validateEquipmentResult(parsedData);

    const sources: { title: string; uri: string }[] = [];
     if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || "Guía de Equipamiento",
            uri: chunk.web.uri
          });
        }
      });
    }

    return { ...validatedData, sources };

  } catch (error) {
    console.error("Error generating equipment:", error);
    // Propagar el mensaje de error original si es útil
    if (error instanceof Error) throw error;
    throw new Error("No se pudieron generar recomendaciones de equipamiento.");
  }
};

export const generateSupportMemories = async (query: string): Promise<SupportMemoryResult> => {
  const model = "gemini-2.5-flash";
  const searchTerm = query; 

  const prompt = `
    ROL: Eres un experto en Dragon Ball Legends.
    TAREA: Listar "Supporters" (Items de Apoyo DBL-SUP-XXX).
    
    INPUT: "${searchTerm || "LISTAR TODOS LOS SUPPORTERS DISPONIBLES"}"
    
    INSTRUCCIONES:
    1. Si no hay input específico, lista AL MENOS 10 supporters.
    2. Genera un JSON válido.
    
    ESTRUCTURA JSON:
    ${JSON.stringify(expectedSupportStructure, null, 2)}
  `;

  try {
     const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) throw new Error("Respuesta vacía de la IA");

    const parsedData = cleanAndParseJSON(text);
    const validatedData = validateSupportMemoryResult(parsedData);
    
    const sources: { title: string; uri: string }[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || "DBL Supporters DB",
            uri: chunk.web.uri
          });
        }
      });
    }

    return { ...validatedData, sources };

  } catch (error) {
    console.error("Error generating supports:", error);
    if (error instanceof Error) throw error;
    throw new Error("No se pudo obtener información de Supporters.");
  }
}