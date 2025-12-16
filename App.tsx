import React, { useState } from 'react';
import { generateTeamFormation } from './services/geminiService';
import { TeamFormation, TagOption } from './types';
import { POPULAR_TAGS } from './constants';
import { CharacterCard } from './components/CharacterCard';
import { EquipmentView } from './components/EquipmentView';
import { SupportView } from './components/SupportView';
import { IconSparkles, IconRefresh, IconSearch, IconZap, IconShield, IconSword, IconFilm } from './components/Icons';

type ViewMode = 'team' | 'equipment' | 'support';

function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('team');

  // --- States for Team Builder ---
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [customInput, setCustomInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [team, setTeam] = useState<TeamFormation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateTeam = async () => {
    // Si hay un Tag seleccionado, ese es el tema principal. El input custom se convierte en contexto extra.
    // Si NO hay Tag, el input custom es el tema principal.
    const mainQuery = selectedTag || customInput;
    const contextInfo = selectedTag ? customInput : '';

    if (!mainQuery) {
      setError("Por favor selecciona una etiqueta o escribe una descripción personalizada.");
      return;
    }

    setLoading(true);
    setError(null);
    setTeam(null);

    try {
      const result = await generateTeamFormation(mainQuery, contextInfo);
      setTeam(result);
    } catch (err) {
      setError("Hubo un error al generar el equipo. Por favor intenta de nuevo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTagClick = (tagId: string) => {
    // Toggle tag
    setSelectedTag(tagId === selectedTag ? '' : tagId);
    // No limpiamos customInput, permitiendo al usuario añadir contexto
  };

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomInput(e.target.value);
    // No limpiamos selectedTag
  };

  return (
    <div className="min-h-screen bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black text-white pb-12 relative">
      
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <IconSparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="font-tech text-2xl font-bold tracking-wider">
              <span className="text-white">DBL</span>
              <span className="dbl-gradient-text ml-1">ARCHITECT</span>
            </h1>
          </div>
          <div className="text-xs text-gray-500 hidden sm:block font-tech tracking-widest">
            AI POWERED FORMATION BUILDER
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="flex justify-center">
          <div className="bg-slate-900/80 p-1 rounded-xl border border-white/10 inline-flex shadow-lg backdrop-blur-sm overflow-x-auto max-w-full">
            <button
              onClick={() => setCurrentView('team')}
              className={`
                px-4 md:px-6 py-2 rounded-lg text-xs md:text-sm font-bold tracking-wide transition-all duration-200 flex items-center gap-2 whitespace-nowrap
                ${currentView === 'team' 
                  ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <IconShield className="w-4 h-4" />
              TEAM BUILDER
            </button>
            <button
              onClick={() => setCurrentView('equipment')}
              className={`
                px-4 md:px-6 py-2 rounded-lg text-xs md:text-sm font-bold tracking-wide transition-all duration-200 flex items-center gap-2 whitespace-nowrap
                ${currentView === 'equipment' 
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <IconSword className="w-4 h-4" />
              EQUIPMENT
            </button>
            <button
              onClick={() => setCurrentView('support')}
              className={`
                px-4 md:px-6 py-2 rounded-lg text-xs md:text-sm font-bold tracking-wide transition-all duration-200 flex items-center gap-2 whitespace-nowrap
                ${currentView === 'support' 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <IconFilm className="w-4 h-4" />
              SUPPORTS
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* VIEW: SUPPORT MEMORIES */}
        {currentView === 'support' && (
          <SupportView />
        )}

        {/* VIEW: EQUIPMENT */}
        {currentView === 'equipment' && (
          <EquipmentView />
        )}

        {/* VIEW: TEAM BUILDER */}
        {currentView === 'team' && (
          <>
            <section className="mb-12 max-w-4xl mx-auto animate-fade-in-up">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-3 font-tech">Define tu Estrategia</h2>
                <p className="text-gray-400">Selecciona una etiqueta base y añade instrucciones extra si lo deseas.</p>
              </div>

              <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-sm">
                
                {/* Tag Selection */}
                <div className="mb-6">
                  <label className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-3 block">Etiquetas Populares</label>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_TAGS.map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => handleTagClick(tag.label)}
                        className={`
                          px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border
                          ${selectedTag === tag.label 
                            ? 'bg-orange-600 border-orange-500 text-white shadow-[0_0_15px_rgba(234,88,12,0.5)]' 
                            : 'bg-slate-800 border-slate-700 text-gray-400 hover:border-gray-500 hover:text-white'}
                        `}
                      >
                        {tag.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Input */}
                <div className="relative mb-8">
                  <label className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-3 flex justify-between">
                    <span>{selectedTag ? "Instrucciones Adicionales (Opcional)" : "Búsqueda Personalizada"}</span>
                    {selectedTag && <span className="text-orange-400">Tag Activo: {selectedTag}</span>}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={customInput}
                      onChange={handleCustomInputChange}
                      placeholder={selectedTag ? "Ej: Priorizar Defensa, Sin Ultras, Enfocado en Blast..." : "Ej: Equipo Mono Purple, Saga de Boo, Solo Goku..."}
                      className="w-full bg-black/40 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                    />
                    <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={handleGenerateTeam}
                  disabled={loading || (!selectedTag && !customInput)}
                  className={`
                    w-full py-4 rounded-xl font-bold font-tech text-lg tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2
                    ${loading 
                      ? 'bg-gray-800 cursor-wait text-gray-500' 
                      : 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white shadow-lg shadow-orange-900/40 hover:shadow-orange-600/40 transform hover:-translate-y-0.5'}
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                  `}
                >
                  {loading ? (
                    <>
                      <IconRefresh className="animate-spin w-5 h-5" />
                      Analizando Meta & Tier List...
                    </>
                  ) : (
                    <>
                      <IconSparkles className="w-5 h-5" />
                      Generar Formación {selectedTag ? `"${selectedTag}"` : ''}
                    </>
                  )}
                </button>
                
                {error && (
                  <div className="mt-4 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-200 text-sm text-center animate-pulse">
                    {error}
                  </div>
                )}
              </div>
            </section>

            {/* Results Section */}
            {team && (
              <section className="animate-fade-in-up">
                {/* Team Header */}
                <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-6 border-b border-white/10 pb-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-4xl font-tech font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                        {team.teamName}
                      </h2>
                      {team.abilityBonus && (
                        <div className="flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/50 px-3 py-1 rounded-full whitespace-nowrap">
                           <IconZap className="w-4 h-4 text-yellow-400" />
                           <span className="text-yellow-400 font-bold font-tech tracking-wider text-sm">
                             BONUS: {team.abilityBonus}
                           </span>
                        </div>
                      )}
                    </div>
                    <p className="mt-2 text-gray-400 max-w-2xl text-sm leading-relaxed border-l-2 border-orange-500 pl-4 bg-slate-900/30 py-2 pr-2 rounded-r">
                      <span className="text-orange-400 font-bold uppercase text-xs block mb-1">Estrategia</span>
                      {team.coreStrategy}
                    </p>
                  </div>
                  <div className="text-right hidden md:block opacity-20">
                     <div className="text-6xl font-tech font-bold text-white/10">META</div>
                     <div className="text-2xl font-tech font-bold">{new Date().getFullYear()}</div>
                  </div>
                </div>

                {/* Formation Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {team.members.map((char, index) => (
                    <CharacterCard key={index} character={char} index={index} />
                  ))}
                </div>

                {/* Sources / Info Footer */}
                <div className="space-y-4">
                  {team.sources && team.sources.length > 0 && (
                    <div className="p-4 bg-slate-900/80 rounded-xl border border-white/10">
                      <h4 className="text-xs uppercase font-bold text-gray-400 mb-2 flex items-center gap-2">
                        <IconSearch className="w-3 h-3" /> Fuentes de Información (Tier List & Meta)
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-blue-400">
                        {team.sources.map((source, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-300 truncate block">
                              {source.title || source.uri}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="p-6 bg-slate-900/50 rounded-xl border border-white/5 text-center">
                    <p className="text-gray-500 text-sm">
                      Nota: El Bonus de Habilidad es una estimación optimizada. Asegúrate de revisar tus niveles de Zenkai y Estrellas en el juego.
                    </p>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

      </main>

      {/* Signature */}
      <div className="fixed bottom-3 right-4 z-50 pointer-events-none select-none">
        <span className="text-[10px] font-tech font-bold text-white/20 uppercase tracking-[0.2em] hover:text-white/50 transition-colors duration-300 cursor-default">
          Made by Dario
        </span>
      </div>
    </div>
  );
}

export default App;