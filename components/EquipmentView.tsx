import React, { useState } from 'react';
import { generateCharacterEquipment } from '../services/geminiService';
import { CharacterEquipmentResult } from '../types';
import { IconSearch, IconSparkles, IconRefresh, IconZap, IconShield, IconSword } from './Icons';

// Componente simple para manejar la imagen con fallback
const EquipmentImage = ({ src, alt, type }: { src?: string, alt: string, type: string }) => {
  const [error, setError] = useState(false);
  
  // Colores de borde/fondo para el fallback según rareza
  const getFallbackColors = () => {
    if (type === 'Platinum' || type === 'Unique') return 'bg-red-900/50 border-red-500 text-red-300';
    if (type === 'Awakened') return 'bg-yellow-900/50 border-yellow-500 text-yellow-300';
    return 'bg-slate-700 border-slate-500 text-gray-400';
  };

  if (!src || error) {
    return (
      <div className={`w-16 h-16 rounded-md border-2 flex items-center justify-center flex-shrink-0 shadow-lg ${getFallbackColors()}`}>
        <span className="text-[10px] font-bold text-center leading-none px-1">DBL EQUIP</span>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className="w-16 h-16 rounded-md border-2 border-white/20 object-cover bg-black flex-shrink-0 shadow-lg shadow-black/50"
      onError={() => setError(true)}
    />
  );
};

export const EquipmentView: React.FC = () => {
  const [characterInput, setCharacterInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CharacterEquipmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!characterInput.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await generateCharacterEquipment(characterInput);
      setResult(data);
    } catch (err) {
      setError("No se pudo encontrar equipamiento para ese personaje. Intenta ser más específico con el nombre.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in-up max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3 font-tech">Analista de Equipamiento</h2>
        <p className="text-gray-400">Encuentra los 3 mejores equipamientos (BiS) para maximizar tus personajes.</p>
      </div>

      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-sm mb-12">
        <div className="relative">
          <input
            type="text"
            value={characterInput}
            onChange={(e) => setCharacterInput(e.target.value)}
            placeholder="Nombre del personaje (Ej: Beast Gohan, Ultra UI Goku, MVP 17...)"
            className="w-full bg-black/40 border border-white/20 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-lg"
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
          />
          <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-6 h-6" />
          
          <button
            onClick={handleAnalyze}
            disabled={loading || !characterInput}
            className={`
              absolute right-2 top-2 bottom-2 px-6 rounded-lg font-bold font-tech tracking-widest uppercase transition-all duration-300 flex items-center gap-2
              ${loading 
                ? 'bg-gray-800 text-gray-500 cursor-wait' 
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-900/40'}
            `}
          >
             {loading ? <IconRefresh className="animate-spin" /> : 'ANALIZAR'}
          </button>
        </div>
        {error && <p className="mt-4 text-red-400 text-center text-sm">{error}</p>}
      </div>

      {result && (
        <div className="animate-fade-in-up">
           <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
              <h3 className="text-2xl font-tech font-bold text-white">
                Build Recomendada: <span className="text-cyan-400">{result.characterName}</span>
              </h3>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {result.bestEquipments.map((equip, idx) => {
                const isPlatinum = equip.type === 'Platinum' || equip.type === 'Unique';
                const isAwakened = equip.type === 'Awakened';
                const has4Slots = equip.slots.length >= 4;
                
                // Construct URL logic
                const finalImage = equip.imageUrl || (equip.equipmentId ? `https://legends.dbz.space/Img/equipment/${equip.equipmentId}.png` : undefined);

                // Slot color indicators (simulated progression + 4th slot special)
                const slotColors = [
                  "border-green-500 text-green-500", // Slot 1
                  "border-yellow-500 text-yellow-500", // Slot 2
                  "border-red-500 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]", // Slot 3
                  "border-purple-500 text-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.6)]" // Slot 4 (Ultra Only)
                ];

                return (
                  <div key={idx} className={`
                    relative group rounded-xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 flex flex-col
                    ${isPlatinum ? 'border-red-500/50 bg-gradient-to-b from-red-950/40 to-black' : ''}
                    ${isAwakened ? 'border-yellow-500/50 bg-gradient-to-b from-yellow-950/40 to-black' : ''}
                    ${!isPlatinum && !isAwakened ? 'border-white/10 bg-slate-900/40' : ''}
                    ${has4Slots ? 'ring-1 ring-purple-500/30' : ''}
                  `}>
                    {/* Header Color Bar */}
                    <div className={`h-1.5 w-full ${isPlatinum ? 'bg-red-600' : isAwakened ? 'bg-yellow-500' : 'bg-gray-500'}`}>
                      {has4Slots && <div className="h-full w-full bg-gradient-to-r from-red-600 via-purple-600 to-red-600 animate-pulse opacity-50"></div>}
                    </div>
                    
                    <div className="p-5 h-full flex flex-col">
                      <div className="flex justify-between items-start mb-3">
                        <span className={`
                          text-[10px] uppercase font-black px-2 py-0.5 rounded tracking-wider
                          ${isPlatinum ? 'bg-red-600 text-white' : isAwakened ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-gray-300'}
                        `}>
                          {equip.type}
                        </span>
                        {has4Slots && (
                          <span className="text-[9px] font-black uppercase text-purple-400 tracking-wider px-2 py-0.5 border border-purple-500/50 rounded bg-purple-900/20">
                            ULTRA PLAT
                          </span>
                        )}
                      </div>

                      {/* Image and Title Row */}
                      <div className="flex gap-4 mb-5 items-center">
                         <EquipmentImage src={finalImage} alt={equip.name} type={equip.type} />
                         <h4 className="text-lg font-bold text-white leading-tight group-hover:text-cyan-300 transition-colors">
                           {equip.name}
                         </h4>
                      </div>

                      {/* Detailed Slots */}
                      <div className="space-y-3 flex-grow bg-black/20 p-3 rounded-lg border border-white/5">
                        {equip.slots.map((slotText, slotIdx) => (
                           <div key={slotIdx} className="flex gap-3 items-start group/slot">
                              <div className={`
                                w-5 h-5 rounded-full border bg-black flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5
                                ${slotColors[slotIdx] || slotColors[2]}
                              `}>
                                {slotIdx + 1}
                              </div>
                              <div className="flex-1">
                                {slotIdx === 3 && (
                                  <span className="block text-[9px] font-black text-purple-400 uppercase tracking-wider mb-0.5">ULTRA ABILITY</span>
                                )}
                                <p className="text-xs text-gray-300 leading-snug group-hover/slot:text-white transition-colors">
                                  {slotText.replace(/Slot \d+:/i, '').trim()}
                                </p>
                              </div>
                           </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/5 text-center">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Obtención</p>
                        <p className="text-xs text-cyan-200/70 truncate">{equip.whereToGet}</p>
                      </div>
                      
                      <div className="mt-2 text-center">
                         <p className="text-[10px] text-gray-500 italic">"{equip.reason}"</p>
                      </div>
                    </div>
                  </div>
                );
              })}
           </div>

           <div className="bg-slate-900/30 border border-white/5 rounded-xl p-4 flex gap-4 items-start">
              <IconSparkles className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-sm text-yellow-400 mb-1">Consejos del Arquitecto</h4>
                <p className="text-sm text-gray-400">{result.tips || "Prioriza conseguir el primer slot en rojo antes de mejorar el resto."}</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
