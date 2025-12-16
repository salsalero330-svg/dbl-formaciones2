import React from 'react';
import { Character, CharacterRarity } from '../types';
import { ELEMENT_STYLES, ELEMENT_INFO, ElementKey } from '../constants';
import { IconSword, IconShield, IconZap, IconCrosshair, IconExternalLink } from './Icons';

interface CharacterCardProps {
  character: Character;
  index: number;
}

const StyleIcon = ({ role }: { role: string }) => {
  const s = role.toLowerCase();
  if (s === 'melee') return <IconSword className="w-4 h-4" />;
  if (s === 'ranged') return <IconCrosshair className="w-4 h-4" />;
  if (s === 'defense') return <IconShield className="w-4 h-4" />;
  return <IconZap className="w-4 h-4" />;
};

const RarityBadge = ({ rarity }: { rarity: CharacterRarity }) => {
  if (rarity === 'ULTRA') {
    return (
      <div className="absolute top-0 right-0 z-20">
         <div className="relative overflow-hidden bg-black text-white text-[10px] font-black italic tracking-widest px-3 py-1 rounded-bl-xl border-l border-b border-white/20 shadow-lg">
            <span className="relative z-10 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
              ULTRA
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 animate-pulse"></div>
         </div>
      </div>
    );
  }
  
  if (rarity === 'LEGENDS LIMITED') {
    return (
      <div className="absolute top-0 right-0 z-20">
         <div className="bg-gradient-to-b from-[#e6b800] to-[#b38f00] text-black text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-bl-xl border-l border-b border-[#ffd700] shadow-[0_0_10px_rgba(255,215,0,0.3)]">
            LEGENDS LIMITED
         </div>
      </div>
    );
  }
  
  return (
    <div className="absolute top-0 right-0 z-20">
       <div className="bg-gradient-to-b from-[#fbbf24] to-[#d97706] text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-bl-lg shadow-sm">
          SPARKING
       </div>
    </div>
  );
};

export const CharacterCard: React.FC<CharacterCardProps> = ({ character, index }) => {
  const isLeader = index === 0;
  // Los primeros 3 son core, o si la IA explicitamente puso la posición
  const isCore = character.position ? character.position === 'CORE' : index < 3;
  
  // Obtenemos info básica del elemento para el badge y tooltips (Game Logic)
  const elementKey = character.element as ElementKey;
  const elementStyles = ELEMENT_STYLES[elementKey] || ELEMENT_STYLES.LGT;
  const info = ELEMENT_INFO[elementKey] || ELEMENT_INFO.LGT;
  
  const isUltra = character.rarity === 'ULTRA';

  // AI-Detected Visual Color Logic
  // Si la IA devuelve un color visual (vision), lo usamos. Si no, fallback al estilo del elemento.
  // Nota: ELEMENT_STYLES usa clases de Tailwind, no hex, así que usamos un color hardcoded seguro si no hay hex.
  const aiColor = character.colorHex;
  
  // Estilos dinámicos basados en la visión de la IA
  const cardStyle: React.CSSProperties = aiColor ? {
    background: `linear-gradient(135deg, ${aiColor}AA 0%, #000000 100%)`,
    borderColor: aiColor,
    boxShadow: `0 0 15px ${aiColor}40`
  } : {};

  // Lógica inteligente para el enlace (ID > URL Proporcionada > Búsqueda genérica)
  let characterLink = '';
  if (character.characterId) {
    characterLink = `https://legends.dbz.space/characters/search?q=${character.characterId}`;
  } else if (character.characterUrl) {
    characterLink = character.characterUrl;
  } else {
    characterLink = `https://dblegends.net/?search=${encodeURIComponent(character.name)}`;
  }
  
  return (
    <div 
      className={`
        relative overflow-hidden rounded-xl shadow-lg group transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1
        border
        ${isLeader ? 'ring-2 ring-yellow-500/50 scale-[1.02]' : ''}
        ${isUltra ? 'ring-1 ring-purple-500/50' : ''}
        ${isCore ? 'h-[360px]' : 'opacity-90 h-[300px] hover:opacity-100'}
        ${!aiColor ? elementStyles.background : ''} 
        ${!aiColor ? elementStyles.border : ''}
      `}
      style={cardStyle}
    >
      {/* Animated Border for Ultra */}
      {isUltra && (
        <div className="absolute -inset-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-30 blur-sm z-0"></div>
      )}

      {/* Background Overlay if no AI Color */}
      {!aiColor && (
         <div className={`absolute inset-0 ${elementStyles.background} opacity-60 z-0`}></div>
      )}
      <div className="absolute inset-0 bg-black/30 z-0"></div>
      
      {/* Glow effect on Hover (Dynamic if AI color, else generic) */}
      <div 
         className={`absolute inset-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100`}
         style={aiColor ? { boxShadow: `inset 0 0 50px ${aiColor}66` } : {}}
      ></div>

      <RarityBadge rarity={character.rarity} />

      <div className="relative z-10 p-4 flex flex-col h-full justify-between">
        
        {/* Header: Element & Role (Keep Element color for strict game logic) */}
        <div className="flex justify-between items-start mb-2 pr-16">
          <div className={`
            text-xs font-bold px-2 py-1 rounded uppercase flex items-center gap-1
            ${elementStyles.badge} ${elementStyles.text === 'text-gray-900' ? 'text-black' : 'text-white'}
          `}>
            <span>{character.element}</span>
            <span className="opacity-70">|</span>
            <StyleIcon role={character.role} />
          </div>
          
          <div className="flex gap-1 absolute top-12 left-4">
             <div className={`
               text-[10px] font-black px-1.5 py-0.5 rounded border uppercase
               ${isCore ? 'bg-orange-500 border-orange-300 text-white' : 'bg-slate-700 border-slate-500 text-gray-300'}
             `}>
               {isCore ? 'CORE' : 'BENCH'}
             </div>

             {character.zenkaiAwakened && (
              <div className="bg-yellow-500 text-black text-[10px] font-black px-1.5 py-0.5 rounded border border-yellow-200 shadow shadow-yellow-500/50 animate-pulse">
                ZENKAI
              </div>
            )}
          </div>
        </div>

        {/* Character Info */}
        <div className={`mb-3 ${isCore ? 'mt-6' : 'mt-6'}`}>
          <div className="flex items-center gap-2 mb-0.5">
            <h3 
               className={`font-tech font-bold leading-tight text-white transition-colors ${isCore ? 'text-2xl' : 'text-lg'}`}
               style={aiColor ? { textShadow: `0 0 10px ${aiColor}` } : {}}
            >
              {character.name}
            </h3>
            <a 
              href={characterLink}
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors p-1 bg-black/30 rounded-full hover:bg-white/10"
              title={character.characterId ? `Ver ficha técnica: ${character.characterId}` : "Buscar personaje"}
            >
              <IconExternalLink className="w-4 h-4" />
            </a>
          </div>
          <p className="text-sm text-gray-300 italic truncate flex items-center gap-1">
             {character.title}
             {character.characterId && <span className="text-[9px] text-gray-500 bg-black/40 px-1 rounded ml-1 font-mono">{character.characterId}</span>}
          </p>
        </div>

        {/* Stats / Reason */}
        <div className="space-y-2 mt-auto">
          <div className="bg-black/50 rounded p-2 border border-white/5 backdrop-blur-sm">
            <p className="text-[10px] uppercase text-gray-400 font-bold mb-0.5">Habilidad Z</p>
            <p className="text-xs text-gray-200 leading-snug line-clamp-2">{character.zAbility}</p>
          </div>
          
          <div className="bg-white/5 rounded p-2 border border-white/5 backdrop-blur-sm">
             <p className="text-[10px] uppercase text-gray-400 font-bold mb-0.5">
               {isCore ? 'Por qué es Meta' : 'Función Zenkai'}
             </p>
             <p className="text-xs text-gray-300 leading-snug line-clamp-2">{character.reason}</p>
          </div>

          {/* Element Info Footer */}
          <div className="flex items-center justify-between text-[10px] font-medium opacity-70 bg-black/30 rounded px-2 py-1">
             <span>Fuerte vs: <span className="text-white font-bold">{info.strongAgainst}</span></span>
             <span>Débil vs: <span className="text-white font-bold">{info.weakAgainst}</span></span>
          </div>
        </div>

        {isLeader && (
           <div className="absolute top-1/2 right-0 -translate-y-1/2 pointer-events-none opacity-10">
              <span className="text-6xl font-black font-tech text-white rotate-90 block">LEADER</span>
           </div>
        )}
      </div>
    </div>
  );
};
