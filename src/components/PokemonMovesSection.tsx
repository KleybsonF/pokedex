"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Gamepad2,
  Loader2,
  RefreshCw,
  Search,
  Swords,
  X,
} from "lucide-react";
import type { PokemonEntry, PokemonMovesRecord } from "@/types/pokemon";
import {
  MOVE_DAMAGE_CLASS_META,
  POKEMON_TYPES,
  getLearnMethodLabel,
  getVersionGroupLabel,
} from "@/lib/constants";
import { loadPokemonMoves } from "@/lib/pokeapi";

interface PokemonMovesSectionProps {
  pokemon: PokemonEntry;
  baseSpeciesEntry?: PokemonEntry;
  onSelectPokemon: (pokemon: PokemonEntry) => void;
}

function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function PokemonMovesSection({
  pokemon,
  baseSpeciesEntry,
  onSelectPokemon,
}: PokemonMovesSectionProps) {
  const [movesByPokemonId, setMovesByPokemonId] = useState<
    Record<number, PokemonMovesRecord>
  >({});
  const [errorByPokemonId, setErrorByPokemonId] = useState<
    Record<number, string>
  >({});
  const [retryCounter, setRetryCounter] = useState(0);

  // Per-pokemon UI selections
  const [selectedGameMap, setSelectedGameMap] = useState<
    Record<number, string>
  >({});
  const [selectedMethod, setSelectedMethod] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const record = movesByPokemonId[pokemon.id] ?? null;
  const errorMessage = errorByPokemonId[pokemon.id] ?? null;
  const isLoading = !record && !errorMessage;

  useEffect(() => {
    if (movesByPokemonId[pokemon.id]) return;
    let active = true;
    const targetId = pokemon.id;

    loadPokemonMoves(targetId)
      .then((data) => {
        if (!active) return;
        setMovesByPokemonId((prev) => ({ ...prev, [targetId]: data }));
        setErrorByPokemonId((prev) => {
          if (!(targetId in prev)) return prev;
          const next = { ...prev };
          delete next[targetId];
          return next;
        });
      })
      .catch((err) => {
        if (!active) return;
        setErrorByPokemonId((prev) => ({
          ...prev,
          [targetId]:
            err instanceof Error
              ? err.message
              : "Não foi possível carregar os golpes deste Pokémon.",
        }));
      });

    return () => {
      active = false;
    };
  }, [pokemon.id, retryCounter, movesByPokemonId]);

  const handleRetry = useCallback(() => {
    const targetId = pokemon.id;
    setErrorByPokemonId((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
    setRetryCounter((c) => c + 1);
  }, [pokemon.id]);

  // Resolve active game (defaults to first/most recent game available for this Pokémon)
  const games = useMemo(() => record?.games ?? [], [record]);
  const storedGame = selectedGameMap[pokemon.id];
  const activeGame = useMemo(() => {
    if (games.length === 0) return null;
    if (storedGame) {
      const found = games.find((g) => g.versionGroup === storedGame);
      if (found) return found;
    }
    return games[0];
  }, [games, storedGame]);

  // Ensure selectedMethod actually exists for the active game; fall back to "all"
  const effectiveMethod = useMemo(() => {
    if (!activeGame) return "all";
    if (selectedMethod === "all") return "all";
    return activeGame.availableMethods.includes(selectedMethod)
      ? selectedMethod
      : "all";
  }, [activeGame, selectedMethod]);

  const methodCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!activeGame) return counts;
    for (const mv of activeGame.moves) {
      counts.set(mv.learnMethod, (counts.get(mv.learnMethod) ?? 0) + 1);
    }
    return counts;
  }, [activeGame]);

  const filteredMoves = useMemo(() => {
    if (!activeGame) return [];
    const q = normalizeSearch(searchQuery);
    return activeGame.moves.filter((mv) => {
      if (effectiveMethod !== "all" && mv.learnMethod !== effectiveMethod) {
        return false;
      }
      if (q) {
        const nameNorm = normalizeSearch(mv.name);
        const slugNorm = normalizeSearch(mv.slug);
        const typeMeta = POKEMON_TYPES[mv.type];
        const typePt = typeMeta ? normalizeSearch(typeMeta.labelPt) : "";
        const typeEn = typeMeta ? normalizeSearch(typeMeta.labelEn) : "";
        if (
          !nameNorm.includes(q) &&
          !slugNorm.includes(q) &&
          !typePt.includes(q) &&
          !typeEn.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [activeGame, effectiveMethod, searchQuery]);

  const activeGameLabel = activeGame
    ? getVersionGroupLabel(activeGame.versionGroup)
    : "";

  if (isLoading) {
    return (
      <div className="space-y-4 py-2">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-red-500" />
          <span>Consultando golpes e movimentos na PokéAPI...</span>
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/80" />
          <div className="flex gap-2">
            <div className="h-7 w-20 rounded-full bg-slate-100 dark:bg-slate-800/80" />
            <div className="h-7 w-20 rounded-full bg-slate-100 dark:bg-slate-800/80" />
            <div className="h-7 w-20 rounded-full bg-slate-100 dark:bg-slate-800/80" />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-12 rounded-xl bg-slate-100/80 dark:bg-slate-800/60"
            />
          ))}
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-5 text-center space-y-3">
        <AlertCircle className="w-7 h-7 text-red-500 mx-auto" />
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-red-800 dark:text-red-200">
            Erro ao carregar golpes
          </h4>
          <p className="text-xs text-red-700/90 dark:text-red-300/90">
            {errorMessage}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Tentar novamente</span>
        </button>
      </div>
    );
  }

  if (!activeGame || games.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-6 text-center space-y-3">
        <Swords className="w-7 h-7 text-slate-400 mx-auto" />
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Sem tabela exclusiva de golpes para esta forma
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            A PokéAPI não registra uma lista separada de movimentos para{" "}
            <strong>{pokemon.name}</strong> (formas especiais de batalha geralmente utilizam os golpes da forma base).
          </p>
        </div>
        {baseSpeciesEntry && baseSpeciesEntry.id !== pokemon.id && (
          <button
            type="button"
            onClick={() => onSelectPokemon(baseSpeciesEntry)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-4 py-2 text-xs font-bold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <span>Ver golpes de {baseSpeciesEntry.name}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header info */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Swords className="w-4 h-4 text-red-500" />
            <span>Golpes e movimentos</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Disponível em{" "}
            <strong className="font-mono text-slate-800 dark:text-slate-200">
              {games.length}
            </strong>{" "}
            {games.length === 1 ? "jogo" : "jogos"} ·{" "}
            <strong className="font-mono text-slate-800 dark:text-slate-200">
              {record?.totalUniqueMoves ?? 0}
            </strong>{" "}
            golpes únicos no total
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
          Cache local ativo
        </span>
      </div>

      {/* Step 1: Game Selector + Move Search */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0b1325]/60 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5 text-blue-500" />
            <span>Jogo</span>
          </span>
          <select
            value={activeGame.versionGroup}
            onChange={(e) => {
              const nextGame = e.target.value;
              setSelectedGameMap((prev) => ({
                ...prev,
                [pokemon.id]: nextGame,
              }));
            }}
            aria-label="Selecionar jogo para visualizar os golpes"
            className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#10192d] px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
          >
            {games.map((g) => (
              <option key={g.versionGroup} value={g.versionGroup}>
                Gen {g.generationId} · {getVersionGroupLabel(g.versionGroup)} ({g.moves.length})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pesquisar golpe
          </span>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-red-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ex: Flamethrower, Surf, Fogo..."
              aria-label="Pesquisar golpe pelo nome"
              className="w-full rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#10192d] pl-8 pr-8 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpar pesquisa de golpe"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </label>
      </div>

      {/* Step 2: Learn Method Filter Pills (strictly derived from API data for this game) */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Método de aprendizado em {activeGameLabel}
        </span>
        <div
          role="group"
          aria-label="Filtrar golpes por método de aprendizado"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            onClick={() => setSelectedMethod("all")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
              effectiveMethod === "all"
                ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs"
                : "border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
            }`}
          >
            <span>Todos</span>
            <span className="font-mono text-[10px] opacity-75">
              {activeGame.moves.length}
            </span>
          </button>

          {activeGame.availableMethods.map((methodSlug) => {
            const active = effectiveMethod === methodSlug;
            const count = methodCounts.get(methodSlug) ?? 0;
            return (
              <button
                key={methodSlug}
                type="button"
                onClick={() => setSelectedMethod(methodSlug)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-red-600 text-white shadow-xs"
                    : "border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                }`}
              >
                <span>{getLearnMethodLabel(methodSlug)}</span>
                <span className="font-mono text-[10px] opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Results Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Exibindo{" "}
          <strong className="font-mono text-slate-800 dark:text-slate-200">
            {filteredMoves.length}
          </strong>{" "}
          {filteredMoves.length === 1 ? "golpe" : "golpes"} em{" "}
          <strong className="text-slate-700 dark:text-slate-200">
            Pokémon {activeGameLabel}
          </strong>
        </span>
      </div>

      {filteredMoves.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          Nenhum golpe encontrado para o filtro atual em{" "}
          <strong>{activeGameLabel}</strong>.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden sm:block rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="max-h-[360px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10 bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 pl-3.5 pr-2">Golpe</th>
                    <th className="py-2.5 px-2">Tipo</th>
                    <th className="py-2.5 px-2">Categoria</th>
                    <th className="py-2.5 px-2 text-right">Poder</th>
                    <th className="py-2.5 px-2 text-right">Precisão</th>
                    <th className="py-2.5 px-2 text-right">PP</th>
                    <th className="py-2.5 pl-2 pr-3.5 text-right">
                      Aprendizado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 bg-white dark:bg-[#11192a]">
                  {filteredMoves.map((mv) => {
                    const typeMeta =
                      POKEMON_TYPES[mv.type] ?? POKEMON_TYPES.normal;
                    const classMeta = mv.damageClass
                      ? MOVE_DAMAGE_CLASS_META[mv.damageClass]
                      : null;

                    return (
                      <tr
                        key={`${mv.moveId}-${mv.learnMethod}-${mv.level}`}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-2.5 pl-3.5 pr-2">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {mv.name}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500">
                            {activeGameLabel}
                          </div>
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${typeMeta.bgClass} ${typeMeta.textClass}`}
                          >
                            {typeMeta.labelPt}
                          </span>
                        </td>
                        <td className="py-2.5 px-2">
                          {classMeta ? (
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ${classMeta.badgeClass}`}
                            >
                              {classMeta.label}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {mv.power ?? "—"}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-600 dark:text-slate-300">
                          {mv.accuracy ? `${mv.accuracy}%` : "—"}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-600 dark:text-slate-300">
                          {mv.pp ?? "—"}
                        </td>
                        <td className="py-2.5 pl-2 pr-3.5 text-right">
                          <div className="font-semibold text-slate-700 dark:text-slate-200">
                            {getLearnMethodLabel(mv.learnMethod)}
                          </div>
                          {mv.learnMethod === "level-up" && (
                            <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                              {mv.level > 0 ? `Nv. ${mv.level}` : "Inicial / Evolução"}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Compact Cards */}
          <div className="sm:hidden space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
            {filteredMoves.map((mv) => {
              const typeMeta = POKEMON_TYPES[mv.type] ?? POKEMON_TYPES.normal;
              const classMeta = mv.damageClass
                ? MOVE_DAMAGE_CLASS_META[mv.damageClass]
                : null;

              return (
                <div
                  key={`${mv.moveId}-${mv.learnMethod}-${mv.level}`}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {mv.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {activeGameLabel} · {getLearnMethodLabel(mv.learnMethod)}
                        {mv.learnMethod === "level-up"
                          ? mv.level > 0
                            ? ` (Nv. ${mv.level})`
                            : " (Inicial)"
                          : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${typeMeta.bgClass} ${typeMeta.textClass}`}
                      >
                        {typeMeta.labelPt}
                      </span>
                      {classMeta && (
                        <span
                          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${classMeta.badgeClass}`}
                        >
                          {classMeta.label}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Poder</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {mv.power ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Precisão</span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {mv.accuracy ? `${mv.accuracy}%` : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">PP</span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {mv.pp ?? "—"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
