"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Filter,
  Sparkles,
} from "lucide-react";
import {
  LIVING_FORMS_DEX_ID,
  type RegionalDexProgressStat,
} from "@/hooks/usePokedex";
import type { PokedexDefinition } from "@/types/pokemon";
import { PokeballIcon, PokeballWatermark } from "./PokeballIcon";

interface ProgressDashboardProps {
  dexId: string;
  dexName: string;
  dexShortName: string;
  dexSubtitle: string;
  total: number;
  owned: number;
  missing: number;
  percentage: number;
  totalCatalogEntries: number;
  totalMarkedEntries: number;
  nationalOwned: number;
  totalSpecies: number;
  specialOwned: number;
  pokedexDefs: PokedexDefinition[];
  byRegionalDex: RegionalDexProgressStat[];
  isRegionalDexActive: boolean;
  filterBySelectedDex: boolean;
  onSelectDex: (dexId: string) => void;
  onToggleFilterByDex: (enabled: boolean) => void;
  isLoading: boolean;
}

export function ProgressDashboard({
  dexId,
  dexName,
  dexShortName,
  dexSubtitle,
  total,
  owned,
  missing,
  percentage,
  totalCatalogEntries,
  totalMarkedEntries,
  nationalOwned,
  totalSpecies,
  specialOwned,
  pokedexDefs,
  byRegionalDex,
  isRegionalDexActive,
  filterBySelectedDex,
  onSelectDex,
  onToggleFilterByDex,
  isLoading,
}: ProgressDashboardProps) {
  const [showRegionalGrid, setShowRegionalGrid] = useState(false);

  const isComplete = !isLoading && total > 0 && owned >= total;
  const formattedPercent =
    percentage === 100
      ? "100%"
      : percentage === 0
        ? "0%"
        : `${percentage.toFixed(1)}%`;

  // Circular gauge math
  const radius = 29;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  const regionalDefs = pokedexDefs.filter((d) => d.group === "regional");
  const expandedDefs = pokedexDefs.filter((d) => d.group === "expanded");

  return (
    <section
      aria-label="Painel de progresso da coleção"
      className="relative rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#10192d] shadow-md shadow-slate-900/5 dark:shadow-black/30 overflow-hidden"
    >
      {/* Decorative Pokéball Watermark */}
      <PokeballWatermark className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 text-slate-900/[0.03] dark:text-white/[0.035]" />

      {/* Top Pokédex Status Accent Strip */}
      <div
        className={`h-1 w-full ${
          isComplete
            ? "bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-400"
            : "bg-gradient-to-r from-red-600 via-rose-500 to-blue-600"
        }`}
      />

      <div className="relative p-4 sm:p-5 lg:p-6 space-y-4">
        {/* Main Row: Radial Gauge + Dex Title + Reference Selector + Telemetry Readout */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Left: Pokédex Completion Ring & Title */}
          <div className="flex items-center gap-4 min-w-0">
            {/* Circular Pokédex Gauge */}
            <div className="relative h-[74px] w-[74px] shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 72 72"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="36"
                  cy="36"
                  r={radius}
                  fill="none"
                  strokeWidth="6"
                  className="stroke-slate-100 dark:stroke-slate-800/90"
                />
                <circle
                  cx="36"
                  cy="36"
                  r={radius}
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className={`transition-all duration-700 ease-out ${
                    isComplete
                      ? "stroke-emerald-500"
                      : percentage >= 50
                        ? "stroke-blue-500"
                        : "stroke-red-500"
                  }`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {isComplete ? (
                  <Award className="w-5 h-5 text-amber-500" />
                ) : (
                  <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {isLoading ? "—" : formattedPercent}
                  </span>
                )}
              </div>
            </div>

            {/* Active Pokédex Identity */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="font-display text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                  {dexName}
                </h2>
                {isComplete ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    <Sparkles className="w-3 h-3" />
                    <span>Pokédex Completa!</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Salvo</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                {dexSubtitle}
              </p>

              {/* Compact Telemetry Readout Pills */}
              <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 px-2.5 py-1">
                  <PokeballIcon filled className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-mono text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                    {isLoading ? "—" : owned.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700/80 dark:text-emerald-400/80">
                    coletados
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 px-2.5 py-1">
                  <PokeballIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span className="font-mono text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    {isLoading ? "—" : missing.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    restantes
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 px-2.5 py-1">
                  <span className="font-mono text-xs sm:text-sm font-extrabold text-blue-700 dark:text-blue-300">
                    {isLoading ? "—" : total.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-[11px] font-semibold text-blue-700/80 dark:text-blue-300/80">
                    registrados
                  </span>
                </div>

                <span className="hidden sm:inline text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {dexId === "national"
                    ? `${specialOwned.toLocaleString("pt-BR")} formas especiais`
                    : dexId === LIVING_FORMS_DEX_ID
                      ? `${nationalOwned.toLocaleString("pt-BR")} espécies únicas`
                      : `${nationalOwned.toLocaleString("pt-BR")} na National (${totalMarkedEntries} total)`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Pokédex Reference Switcher & Controls */}
          <div className="flex flex-col sm:flex-row xl:flex-col items-stretch sm:items-center xl:items-end gap-2 shrink-0">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <label className="relative flex items-center">
                <BookOpen
                  className="pointer-events-none absolute left-3 w-4 h-4 text-red-500"
                  aria-hidden="true"
                />
                <select
                  value={dexId}
                  onChange={(e) => onSelectDex(e.target.value)}
                  aria-label="Selecionar Pokédex de referência"
                  className="w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/90 pl-9 pr-8 py-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-red-400/70 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-colors cursor-pointer"
                >
                  <optgroup label="Referência Padrão">
                    <option value="national">
                      National Pokédex ({totalSpecies.toLocaleString("pt-BR")})
                    </option>
                    <option value={LIVING_FORMS_DEX_ID}>
                      Todas as Formas (
                      {totalCatalogEntries.toLocaleString("pt-BR")})
                    </option>
                  </optgroup>
                  {regionalDefs.length > 0 && (
                    <optgroup label="Pokédex Regionais">
                      {regionalDefs.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.total})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {expandedDefs.length > 0 && (
                    <optgroup label="Versões Atualizadas e DLCs">
                      {expandedDefs.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.total})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </label>

              {isRegionalDexActive && (
                <button
                  type="button"
                  onClick={() => onToggleFilterByDex(!filterBySelectedDex)}
                  aria-pressed={filterBySelectedDex}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                    filterBySelectedDex
                      ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                      : "border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400"
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>
                    {filterBySelectedDex
                      ? `Filtrando: ${dexShortName}`
                      : `Filtrar por ${dexShortName}`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowRegionalGrid((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/70 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <span>Regiões</span>
                {showRegionalGrid ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Pokédex Segmented Progress Rail */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="uppercase tracking-wider">
              Progresso — {dexName}
            </span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
              {owned.toLocaleString("pt-BR")} / {total.toLocaleString("pt-BR")}{" "}
              <span className="text-red-600 dark:text-red-400">
                ({formattedPercent})
              </span>
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={Number(percentage.toFixed(1))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Percentual de conclusão da ${dexName}`}
            className="relative h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden p-0.5 border border-slate-200/80 dark:border-slate-700/70"
          >
            {/* Milestone calibration notches (25%, 50%, 75%) */}
            <div
              className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-slate-300/60 dark:bg-slate-600/50 z-10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-slate-300/60 dark:bg-slate-600/50 z-10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-slate-300/60 dark:bg-slate-600/50 z-10"
              aria-hidden="true"
            />

            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isComplete
                  ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400"
                  : "bg-gradient-to-r from-red-600 via-red-500 to-blue-500"
              }`}
              style={{
                width: `${Math.min(100, Math.max(percentage > 0 ? 1.5 : 0, percentage))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Collapsible Official Regional Pokédexes Grid */}
      {showRegionalGrid && byRegionalDex.length > 0 && (
        <div className="border-t border-slate-200/80 dark:border-slate-800/90 bg-slate-50/80 dark:bg-[#0b1325]/70 px-4 py-4 sm:px-6 animate-fade-slide-up">
          <div className="flex items-center justify-between mb-3 gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pokédex Regionais Oficiais — selecione para alternar referência
            </span>
            {dexId !== "national" && (
              <button
                type="button"
                onClick={() => onSelectDex("national")}
                className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer shrink-0"
              >
                Voltar à National
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {byRegionalDex.map((item) => {
              const isSelected = dexId === item.dexId;
              const regionComplete = item.total > 0 && item.owned >= item.total;
              return (
                <button
                  key={item.dexId}
                  type="button"
                  onClick={() =>
                    onSelectDex(isSelected ? "national" : item.dexId)
                  }
                  className={`text-left rounded-2xl border p-3 transition-all cursor-pointer ${
                    isSelected
                      ? "border-red-500 bg-red-500/8 dark:bg-red-500/15 ring-1 ring-red-500/30 shadow-xs"
                      : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#10192d] hover:border-blue-400/60 dark:hover:border-blue-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        regionComplete
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {item.percent.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        regionComplete
                          ? "bg-emerald-500"
                          : isSelected
                            ? "bg-red-500"
                            : "bg-blue-500"
                      }`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>
                      {item.owned}/{item.total}
                    </span>
                    {regionComplete && (
                      <Sparkles className="w-3 h-3 text-amber-500" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
