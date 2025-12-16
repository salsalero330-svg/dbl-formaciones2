import React, { useState, useEffect } from 'react';
import { generateSupportMemories } from '../services/geminiService';
import { SupportMemoryResult } from '../types';
import { IconSearch, IconRefresh, IconFilm, IconZap, IconShield } from './Icons';

export const SupportView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SupportMemoryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Carga inicial de supports populares
  useEffect(() => {
    handleSearch("");
  }, []);

  const handleSearch = async (searchTerm: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateSupportMemories(searchTerm);
      setResult(data);
    } catch (err) {
      setError("Error al cargar la información. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(query);
    }
  };

  return (
    <div className="animate-fade-in-up max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3 font-tech">DBL Supporters</h2>
        <p className="text-gray-400">Consulta los efectos y condiciones de los Supporters (DBL-SUP) y su progresión de nivel.</p>
      </div>

      <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-sm mb-12 max-w-5xl mx-auto">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar Supporter (Ej: Belmod, Giru, Universe Rep...)"
            className="w-full bg-black/40 border border-white/20 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all text-lg"
            onKeyDown={handleKeyDown}
          />
          <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-6 h-6" />
          
          <button
            onClick={() => handleSearch(query)}
            disabled={loading}
            className={`
              absolute right-2 top-2 bottom-2 px-6 rounded-lg font-bold font-tech tracking-widest uppercase transition-all duration-300 flex items-center gap-2
              ${loading 
                ? 'bg-gray-800 text-gray-500 cursor-wait' 
                : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/40'}
            `}
          >
             {loading ? <IconRefresh className="animate-spin" /> : 'BUSCAR'}
          </button>
        </div>
        {error && <p className="mt-4 text-red-400 text-center text-sm">{error}</p>}
      </div>

      {result && (
        <div className="space-y-8 animate-fade-in-up">
           <div className="flex items-center gap-3 border-b border-white/10 pb-4">
               <IconShield className="text-green-400 w-6 h-6" />
               <h3 className="text-xl font-bold font-tech text-white">Resultados: <span className="text-green-400">{result.query || "Todos los Supporters Disponibles"}</span></h3>
           </div>

           <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
             {result.supports.map((support, idx) => (
               <div key={idx} className="bg-slate-900/60 border border-white/10 rounded-xl overflow-hidden hover:border-green-500/50 transition-colors duration-300 flex flex-col">
                 
                 {/* Header del Supporter */}
                 <div className="p-6 border-b border-white/5 bg-gradient-to-r from-slate-800/50 to-transparent">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                       <div className="flex items-start gap-4">
                          <div className="w-16 h-16 bg-black rounded-lg border-2 border-green-900 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                             {support.imageUrl ? (
                               <img src={support.imageUrl} alt={support.name} className="w-full h-full object-cover" />
                             ) : (
                               <IconZap className="text-green-500 w-8 h-8" />
                             )}
                             <div className="absolute inset-0 bg-green-500/10"></div>
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-white mb-1">{support.name}</h4>
                            <span className="inline-block bg-green-900/30 text-green-300 text-[10px] font-bold px-2 py-0.5 rounded border border-green-500/30 uppercase tracking-wider">
                              {support.tags}
                            </span>
                            <p className="text-sm text-gray-400 mt-2 max-w-md">{support.description}</p>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Tabla de Niveles */}
                 <div className="p-6 bg-black/20 flex-grow flex flex-col justify-end">
                    <h5 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Progresión de Efectos (Por Nivel)</h5>
                    <div className="grid grid-cols-2 gap-3">
                       
                       {/* Nivel 1-29 */}
                       <div className="bg-slate-800/40 rounded-lg p-3 border border-white/5 relative group hover:bg-slate-800/60 transition-colors">
                          <div className="absolute top-0 right-0 bg-slate-700 text-[9px] font-bold px-2 py-0.5 rounded-bl text-gray-300">Lv 1-29</div>
                          <div className="mt-4 text-xs text-gray-300 leading-relaxed whitespace-pre-line line-clamp-3 hover:line-clamp-none">
                            {support.effects.lvl_1_29}
                          </div>
                       </div>

                       {/* Nivel 30-59 */}
                       <div className="bg-slate-800/40 rounded-lg p-3 border border-white/5 relative group hover:bg-slate-800/60 transition-colors">
                          <div className="absolute top-0 right-0 bg-blue-900/50 text-[9px] font-bold px-2 py-0.5 rounded-bl text-blue-300 border-l border-b border-blue-500/30">Lv 30-59</div>
                          <div className="mt-4 text-xs text-gray-300 leading-relaxed group-hover:text-blue-100 transition-colors whitespace-pre-line line-clamp-3 hover:line-clamp-none">
                            {support.effects.lvl_30_59}
                          </div>
                       </div>

                       {/* Nivel 60-98 */}
                       <div className="bg-slate-800/40 rounded-lg p-3 border border-white/5 relative group hover:bg-slate-800/60 transition-colors">
                          <div className="absolute top-0 right-0 bg-purple-900/50 text-[9px] font-bold px-2 py-0.5 rounded-bl text-purple-300 border-l border-b border-purple-500/30">Lv 60-98</div>
                          <div className="mt-4 text-xs text-gray-300 leading-relaxed group-hover:text-purple-100 transition-colors whitespace-pre-line line-clamp-3 hover:line-clamp-none">
                            {support.effects.lvl_60_98}
                          </div>
                       </div>

                       {/* Nivel 99 */}
                       <div className="bg-gradient-to-br from-yellow-900/20 to-black rounded-lg p-3 border border-yellow-500/30 relative group hover:from-yellow-900/30 transition-colors">
                          <div className="absolute top-0 right-0 bg-yellow-600 text-[9px] font-bold px-2 py-0.5 rounded-bl text-black shadow-lg shadow-yellow-500/50">MAX (Lv 99)</div>
                          <div className="mt-4 text-xs text-yellow-100/90 leading-relaxed font-medium whitespace-pre-line line-clamp-3 hover:line-clamp-none">
                            {support.effects.lvl_99}
                          </div>
                       </div>

                    </div>
                 </div>
               </div>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};
