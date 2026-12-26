import React, { useState, useMemo, useEffect, useRef } from 'react';
import { X, Search, Plus, Triangle } from 'lucide-react';
import { EXERCISE_LIBRARY } from '../../data/exerciseLibrary';

const GROUPS = ['all', 'chest', 'back', 'shoulders', 'arms', 'legs', 'core', 'cardio', 'mobility'];

// Mid-workout exercise picker. mode: 'swap' (pivot the current exercise) or 'add'.
// onPick({ name, group }) — group is the library muscle group, used for body-area volume.
export default function ExercisePickerModal({ mode, currentExercise, onPick, onClose }) {
  const currentGroup = currentExercise?.muscleGroup;
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState(mode === 'swap' && GROUPS.includes(currentGroup) ? currentGroup : 'all');
  const searchRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => searchRef.current?.focus(), 150);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    let list = EXERCISE_LIBRARY;
    if (group !== 'all') list = list.filter(ex => ex.group === group);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter(ex => ex.name.toLowerCase().includes(q));
    if (mode === 'swap' && currentExercise) list = list.filter(ex => ex.name !== currentExercise.name);
    return list;
  }, [search, group, mode, currentExercise]);

  const custom = search.trim();
  const showCustom = custom && !results.some(ex => ex.name.toLowerCase() === custom.toLowerCase());
  const customGroup = group !== 'all' ? group : (mode === 'swap' && currentGroup) || 'other';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#1E3328] rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between p-5 pb-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-gray-900 dark:text-[#d8e7de] tracking-tight flex items-center gap-2">
              {mode === 'swap'
                ? <><Triangle className="w-4 h-4 text-emerald-500" /> Pivot exercise</>
                : <><Plus className="w-4 h-4 text-emerald-500" /> Add an exercise</>}
            </h3>
            <p className="text-xs text-gray-500 dark:text-[#d8e7de]/50 mt-0.5 truncate">
              {mode === 'swap'
                ? <>Replacing <span className="font-semibold">{currentExercise?.name}</span> for today only</>
                : 'Added to today’s workout only'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 -mt-1 text-gray-400 min-w-[44px] min-h-[44px] flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search exercises…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-[#C6A45F]/40 rounded-xl dark:bg-[#0a0a0a] dark:text-[#d8e7de] dark:placeholder-[#d8e7de]/30 text-base focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
            {GROUPS.map(g => (
              <button
                key={g}
                onClick={() => setGroup(g)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition min-h-[32px] ${
                  group === g
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white dark:bg-[#0a0a0a]/60 text-gray-600 dark:text-[#d8e7de]/60 border border-gray-200 dark:border-[#C6A45F]/25'
                }`}
              >
                {g === 'all' ? 'All' : g.charAt(0).toUpperCase() + g.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-3 pb-6 space-y-1.5">
          {showCustom && (
            <button
              onClick={() => onPick({ name: custom, group: customGroup })}
              className="w-full p-3 border-2 border-dashed border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 rounded-xl text-sm font-semibold text-left active:bg-emerald-50 dark:active:bg-emerald-900/20"
            >
              <Plus className="w-4 h-4 inline mr-2" />
              Use “{custom}”
            </button>
          )}
          {results.length === 0 && !showCustom && (
            <p className="text-center text-xs text-gray-400 dark:text-[#d8e7de]/40 py-6">No exercises found</p>
          )}
          {results.slice(0, 50).map(ex => (
            <button
              key={ex.name}
              onClick={() => onPick({ name: ex.name, group: ex.group })}
              className="w-full flex items-center gap-3 p-3 bg-white dark:bg-[#0a0a0a]/40 border border-gray-200 dark:border-[#C6A45F]/20 rounded-xl active:bg-emerald-50 dark:active:bg-emerald-900/20 text-left min-h-[52px]"
            >
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 dark:text-[#d8e7de] text-sm truncate">{ex.name}</div>
                <div className="text-xs text-gray-400 dark:text-[#d8e7de]/40 capitalize mt-0.5">{ex.group}</div>
              </div>
              {mode === 'swap'
                ? <Triangle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                : <Plus className="w-4 h-4 text-emerald-500 flex-shrink-0" />}
            </button>
          ))}
          {results.length > 50 && (
            <p className="text-center text-xs text-gray-400 dark:text-[#d8e7de]/40 pt-2">Showing 50 of {results.length}, so search to narrow it down</p>
          )}
        </div>
      </div>
    </div>
  );
}
