"use client";

import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { usePokedex } from "@/hooks/usePokedex";
import { useTheme } from "@/hooks/useTheme";
import { Header } from "./Header";
import { ProgressDashboard } from "./ProgressDashboard";
import { FilterToolbar } from "./FilterToolbar";
import { PokemonGrid } from "./PokemonGrid";
import { PokemonDetailModal } from "./PokemonDetailModal";
import { ImportExportModal } from "./ImportExportModal";
import { Toast } from "./Toast";

export function PokedexApp() {
  const { theme, toggleTheme, mounted } = useTheme();
  const [backupOpen, setBackupOpen] = useState(false);

  const {
    catalog,
    pokedexDefs,
    validIdSet,
    baseByDex,
    formsByDex,
    isLoading,
    error,
    ownedIds,
    isRegionalDexActive,
    filterBySelectedDex,
    regionalEntryMap,
    filters,
    sortBy,
    filteredTotal,
    visiblePokemon,
    hasMore,
    stats,
    activeFilterCount,
    selectedPokemon,
    recentlyToggledId,
    toast,
    setSelectedPokemon,
    handleSelectDex,
    handleToggleFilterByDex,
    toggleOwned,
    applyImportedIds,
    updateFilter,
    resetFilters,
    handleSortChange,
    loadMore,
    showToast,
  } = usePokedex();

  const relatedForms = selectedPokemon
    ? formsByDex.get(selectedPokemon.dexNumber) ?? [selectedPokemon]
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        theme={theme}
        mounted={mounted}
        onToggleTheme={toggleTheme}
        onOpenBackup={() => setBackupOpen(true)}
        ownedCount={stats.owned}
        totalCount={stats.total}
        totalMarkedEntries={stats.totalMarkedEntries}
        dexShortName={stats.dexShortName}
        activeCollectionFilter={filters.collection}
        onSelectCollectionFilter={(next) => updateFilter("collection", next)}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
        {error ? (
          <div className="rounded-2xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-6 text-center space-y-2">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <h2 className="text-base font-bold text-red-800 dark:text-red-200">
              Erro ao carregar a Pokédex
            </h2>
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        ) : (
          <>
            <ProgressDashboard
              dexId={stats.dexId}
              dexName={stats.dexName}
              dexShortName={stats.dexShortName}
              dexSubtitle={stats.dexSubtitle}
              total={stats.total}
              owned={stats.owned}
              missing={stats.missing}
              percentage={stats.percentage}
              totalCatalogEntries={stats.totalCatalogEntries}
              totalMarkedEntries={stats.totalMarkedEntries}
              nationalOwned={stats.nationalOwned}
              totalSpecies={stats.totalSpecies}
              specialOwned={stats.specialOwned}
              pokedexDefs={pokedexDefs}
              byRegionalDex={stats.byRegionalDex}
              isRegionalDexActive={isRegionalDexActive}
              filterBySelectedDex={filterBySelectedDex}
              onSelectDex={handleSelectDex}
              onToggleFilterByDex={handleToggleFilterByDex}
              isLoading={isLoading}
            />

            <FilterToolbar
              filters={filters}
              sortBy={sortBy}
              activeFilterCount={activeFilterCount}
              filteredTotal={filteredTotal}
              catalogTotal={catalog.length}
              activeDexChipLabel={
                filterBySelectedDex && isRegionalDexActive
                  ? stats.dexShortName
                  : null
              }
              onClearDexFilter={() => handleToggleFilterByDex(false)}
              onUpdateFilter={updateFilter}
              onSortChange={handleSortChange}
              onResetFilters={resetFilters}
            />

            <PokemonGrid
              pokemon={visiblePokemon}
              filteredTotal={filteredTotal}
              ownedIds={ownedIds}
              recentlyToggledId={recentlyToggledId}
              regionalEntryMap={regionalEntryMap}
              activeDexShortName={stats.dexShortName}
              hasMore={hasMore}
              isLoading={isLoading}
              onLoadMore={loadMore}
              onToggleOwned={toggleOwned}
              onSelectPokemon={setSelectedPokemon}
              onResetFilters={resetFilters}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#0d1424]/60 py-6 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>
            Dados e artworks oficiais fornecidos por{" "}
            <a
              href="https://pokeapi.co/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-700 dark:text-slate-200 hover:underline"
            >
              PokéAPI
            </a>
            . Pokémon e seus nomes são marcas registradas da Nintendo / Creatures Inc. / GAME FREAK inc.
          </p>
          <p className="font-medium">
            Armazenamento 100% local (IndexedDB + LocalStorage)
          </p>
        </div>
      </footer>

      <PokemonDetailModal
        pokemon={selectedPokemon}
        isOwned={selectedPokemon ? ownedIds.has(selectedPokemon.id) : false}
        ownedIds={ownedIds}
        relatedForms={relatedForms}
        baseByDex={baseByDex}
        regionalEntryNumber={
          selectedPokemon
            ? regionalEntryMap?.get(selectedPokemon.dexNumber)
            : undefined
        }
        activeDexShortName={isRegionalDexActive ? stats.dexShortName : undefined}
        onClose={() => setSelectedPokemon(null)}
        onToggleOwned={toggleOwned}
        onSelectPokemon={setSelectedPokemon}
      />

      <ImportExportModal
        open={backupOpen}
        ownedIds={ownedIds}
        validCatalogIds={validIdSet}
        onClose={() => setBackupOpen(false)}
        onImport={applyImportedIds}
        onExportSuccess={() =>
          showToast("Backup JSON da coleção baixado com sucesso!", "success")
        }
      />

      <Toast toast={toast} />
    </div>
  );
}
