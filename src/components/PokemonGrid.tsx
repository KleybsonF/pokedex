"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import type { PokemonEntry } from "@/types/pokemon";
import { PokemonCard } from "./PokemonCard";
import { PokeballIcon, PokeballWatermark } from "./PokeballIcon";

interface PokemonGridProps {
  pokemon: PokemonEntry[];
  filteredTotal: number;
  ownedIds: Set<number>;
  recentlyToggledId: number | null;
  regionalEntryMap: Map<number, number> | null;
  activeDexShortName: string;
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  onToggleOwned: (pokemon: PokemonEntry) => void;
  onSelectPokemon: (pokemon: PokemonEntry) => void;
  onResetFilters: () => void;
}

export function PokemonGrid({
  pokemon,
  filteredTotal,
  ownedIds,
  recentlyToggledId,
  regionalEntryMap,
  activeDexShortName,
  hasMore,
  isLoading,
  onLoadMore,
  onToggleOwned,
  onSelectPokemon,
  onResetFilters,
}: PokemonGridProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Automatic progressive loading via IntersectionObserver
  useEffect(() => {
    if (!hasMore || isLoading) return;
    const target = sentinelRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "420px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoading, onLoadMore]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3.5 sm:gap-4">
        {Array.from({ length: 18 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-[22px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#10192d] overflow-hidden animate-pulse"
          >
            <div className="bg-slate-100/80 dark:bg-slate-800/40 p-3.5">
              <div className="flex justify-between items-center mb-3">
                <div className="h-4 w-12 rounded-md bg-slate-200 dark:bg-slate-700" />
                <div className="h-6 w-16 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="mx-auto my-3 w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="p-3.5 space-y-2">
              <div className="h-4 w-24 mx-auto rounded bg-slate-200 dark:bg-slate-800" />
              <div className="flex justify-center gap-1.5">
                <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (pokemon.length === 0) {
    return (
      <div className="relative rounded-3xl border border-dashed border-slate-300 dark:border-slate-700/80 bg-white/85 dark:bg-[#10192d]/85 py-16 px-6 text-center overflow-hidden">
        <PokeballWatermark className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 text-slate-900/[0.03] dark:text-white/[0.03]" />
        <div className="relative z-10">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500">
            <PokeballIcon className="w-8 h-8" />
          </div>
          <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
            Nenhum Pokémon detectado no radar
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Nenhum registro da Pokédex corresponde à combinação atual de busca e filtros. Ajuste os critérios ou limpe os filtros para explorar toda a coleção.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-red-600/25 hover:bg-red-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Limpar todos os filtros</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3.5 sm:gap-4">
        {pokemon.map((entry, idx) => (
          <PokemonCard
            key={entry.id}
            pokemon={entry}
            isOwned={ownedIds.has(entry.id)}
            isRecentlyToggled={recentlyToggledId === entry.id}
            regionalEntryNumber={regionalEntryMap?.get(entry.dexNumber)}
            activeDexShortName={activeDexShortName}
            onToggleOwned={onToggleOwned}
            onSelect={onSelectPokemon}
            priorityImage={idx < 12}
          />
        ))}
      </div>

      {/* Progressive load sentinel & fallback button */}
      <div ref={sentinelRef} className="flex flex-col items-center gap-3 py-4">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Exibindo{" "}
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {pokemon.length.toLocaleString("pt-BR")}
          </span>{" "}
          de{" "}
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {filteredTotal.toLocaleString("pt-BR")}
          </span>{" "}
          Pokémon
        </p>

        {hasMore && (
          <button
            type="button"
            onClick={onLoadMore}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10192d] px-5 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-red-400 hover:text-red-600 dark:hover:border-red-500/60 dark:hover:text-red-400 transition-colors cursor-pointer shadow-xs"
          >
            <PokeballIcon className="w-4 h-4 text-red-500" />
            <span>Carregar mais Pokémon</span>
          </button>
        )}
      </div>

      {/* Back to top floating Pokédex action */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Voltar ao topo"
          className="fixed bottom-6 right-6 z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/30 hover:bg-red-700 hover:scale-105 transition-all cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
