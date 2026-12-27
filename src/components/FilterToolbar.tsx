"use client";

import React, { useState } from "react";
import {
  ArrowUpDown,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  CollectionFilter,
  PokedexFilters,
  PokemonType,
  RegionSlug,
  SortOption,
  SpecialFormFilter,
} from "@/types/pokemon";
import {
  GENERATIONS,
  POKEMON_TYPES,
  POKEMON_TYPE_LIST,
  REGIONS,
  REGION_LABELS,
  SORT_OPTIONS,
  SPECIAL_FORM_OPTIONS,
} from "@/lib/constants";

interface FilterToolbarProps {
  filters: PokedexFilters;
  sortBy: SortOption;
  activeFilterCount: number;
  filteredTotal: number;
  catalogTotal: number;
  activeDexChipLabel?: string | null;
  onClearDexFilter?: () => void;
  onUpdateFilter: <K extends keyof PokedexFilters>(
    key: K,
    value: PokedexFilters[K]
  ) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
}

const COLLECTION_TABS: { id: CollectionFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "owned", label: "Possuídos" },
  { id: "missing", label: "Não possuídos" },
];

export function FilterToolbar({
  filters,
  sortBy,
  activeFilterCount,
  filteredTotal,
  catalogTotal,
  activeDexChipLabel,
  onClearDexFilter,
  onUpdateFilter,
  onSortChange,
  onResetFilters,
}: FilterToolbarProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const specialFormLabel =
    SPECIAL_FORM_OPTIONS.find((o) => o.id === filters.specialForm)?.label ?? "";
  const selectedTypeMeta =
    filters.type !== "all" ? POKEMON_TYPES[filters.type] : null;

  return (
    <section
      aria-label="Pesquisa, filtros e ordenação"
      className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#10192d]/95 backdrop-blur-sm shadow-sm p-3.5 sm:p-4 space-y-3"
    >
      {/* Top Row: Prominent Pokédex Search + Collection Filter + Sort */}
      <div className="flex flex-col lg:flex-row gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onUpdateFilter("search", e.target.value)}
            placeholder="Pesquisar Pokémon por nome (ex: Pikachu, Alola), tipo ou #número..."
            aria-label="Pesquisar Pokémon por nome ou número da Pokédex"
            className="w-full rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/90 dark:bg-[#0b1325]/90 pl-10 pr-9 py-2.5 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#0d1629] focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onUpdateFilter("search", "")}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Collection Status Segmented Control */}
        <div
          role="group"
          aria-label="Filtro de posse da coleção"
          className="inline-flex rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/80 dark:bg-[#0b1325]/90 p-1 shrink-0"
        >
          {COLLECTION_TABS.map((tab) => {
            const active = filters.collection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onUpdateFilter("collection", tab.id)}
                className={`flex-1 sm:flex-none rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? tab.id === "owned"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : tab.id === "missing"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-red-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Sort Selector + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex-1 sm:flex-none">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-500"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Ordenar Pokémon"
              className="w-full sm:w-auto appearance-none rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/90 dark:bg-[#0b1325]/90 pl-8 pr-8 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className={`sm:hidden inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold cursor-pointer transition-colors ${
              mobileFiltersOpen || activeFilterCount > 0
                ? "border-red-500/60 bg-red-500/10 text-red-600 dark:text-red-400"
                : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtros</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-red-600 text-white px-1.5 py-0.2 text-[10px] font-mono">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact Secondary Filter Row */}
      <div
        className={`${
          mobileFiltersOpen ? "grid" : "hidden sm:grid"
        } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5`}
      >
        {/* Type with Live Type Color Dot */}
        <label className="relative flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span>Tipo</span>
            {selectedTypeMeta && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: selectedTypeMeta.hex }}
              />
            )}
          </span>
          <select
            value={filters.type}
            onChange={(e) =>
              onUpdateFilter("type", e.target.value as PokemonType | "all")
            }
            className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0b1325]/80 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
          >
            <option value="all">Todos os tipos</option>
            {POKEMON_TYPE_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.labelPt} ({t.labelEn})
              </option>
            ))}
          </select>
        </label>

        {/* Generation */}
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Geração
          </span>
          <select
            value={
              filters.generation === "all" ? "all" : String(filters.generation)
            }
            onChange={(e) =>
              onUpdateFilter(
                "generation",
                e.target.value === "all" ? "all" : Number(e.target.value)
              )
            }
            className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0b1325]/80 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
          >
            <option value="all">Todas as gerações</option>
            {GENERATIONS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label} ({g.range})
              </option>
            ))}
          </select>
        </label>

        {/* Region */}
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Região
          </span>
          <select
            value={filters.region}
            onChange={(e) =>
              onUpdateFilter("region", e.target.value as RegionSlug | "all")
            }
            className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0b1325]/80 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
          >
            <option value="all">Todas as regiões</option>
            {REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        {/* Special Forms */}
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Formas Especiais
          </span>
          <select
            value={filters.specialForm}
            onChange={(e) =>
              onUpdateFilter(
                "specialForm",
                e.target.value as SpecialFormFilter
              )
            }
            className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0b1325]/80 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
          >
            {SPECIAL_FORM_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Footer Strip: Count + Active Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Filter className="w-3.5 h-3.5 text-blue-500" />
          <span>
            Mostrando{" "}
            <strong className="font-mono text-slate-900 dark:text-white">
              {filteredTotal.toLocaleString("pt-BR")}
            </strong>{" "}
            de{" "}
            <span className="font-mono">
              {catalogTotal.toLocaleString("pt-BR")}
            </span>{" "}
            Pokémon
          </span>
        </div>

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 animate-fade-slide-up">
            {activeDexChipLabel && onClearDexFilter && (
              <FilterChip
                label={`Pokédex: ${activeDexChipLabel}`}
                accent="blue"
                onRemove={onClearDexFilter}
              />
            )}
            {selectedTypeMeta && (
              <FilterChip
                label={`Tipo: ${selectedTypeMeta.labelPt}`}
                dotHex={selectedTypeMeta.hex}
                onRemove={() => onUpdateFilter("type", "all")}
              />
            )}
            {filters.generation !== "all" && (
              <FilterChip
                label={`Gen ${filters.generation}`}
                onRemove={() => onUpdateFilter("generation", "all")}
              />
            )}
            {filters.region !== "all" && (
              <FilterChip
                label={`Região: ${REGION_LABELS[filters.region]}`}
                onRemove={() => onUpdateFilter("region", "all")}
              />
            )}
            {filters.specialForm !== "all" && (
              <FilterChip
                label={specialFormLabel}
                onRemove={() => onUpdateFilter("specialForm", "all")}
              />
            )}
            {filters.collection !== "all" && (
              <FilterChip
                label={
                  filters.collection === "owned"
                    ? "Apenas possuídos"
                    : "Apenas não possuídos"
                }
                accent={filters.collection === "owned" ? "emerald" : "blue"}
                onRemove={() => onUpdateFilter("collection", "all")}
              />
            )}
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-full bg-red-600/10 border border-red-500/20 px-2.5 py-1 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-600/20 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar tudo</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function FilterChip({
  label,
  dotHex,
  accent,
  onRemove,
}: {
  label: string;
  dotHex?: string;
  accent?: "blue" | "emerald";
  onRemove: () => void;
}) {
  const toneClass =
    accent === "blue"
      ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
      : accent === "emerald"
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        : "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${toneClass}`}
    >
      {dotHex && (
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: dotHex }}
        />
      )}
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover filtro ${label}`}
        className="rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}
