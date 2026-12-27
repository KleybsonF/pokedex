"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  PokedexDefinition,
  PokedexFilters,
  PokemonEntry,
  SortOption,
} from "@/types/pokemon";
import { loadPokedexCatalog, loadPokedexDefinitions } from "@/lib/pokeapi";
import {
  loadCollection,
  readFilterByDexPreference,
  readSelectedDexPreference,
  saveCollection,
  writeFilterByDexPreference,
  writeSelectedDexPreference,
} from "@/lib/storage";
import { filterPokemon, sortPokemon } from "@/lib/filter-sort";

export const DEFAULT_FILTERS: PokedexFilters = {
  search: "",
  collection: "all",
  type: "all",
  generation: "all",
  region: "all",
  specialForm: "all",
};

export const LIVING_FORMS_DEX_ID = "living-forms";

const PAGE_SIZE = 48;

export interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "info" | "error";
}

export interface RegionalDexProgressStat {
  dexId: string;
  label: string;
  subtitle: string;
  total: number;
  owned: number;
  percent: number;
}

export function usePokedex() {
  const [catalog, setCatalog] = useState<PokemonEntry[]>([]);
  const [pokedexDefs, setPokedexDefs] = useState<PokedexDefinition[]>([]);
  const [totalSpecies, setTotalSpecies] = useState<number>(1025);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [ownedIds, setOwnedIds] = useState<Set<number>>(() => new Set());
  const [collectionReady, setCollectionReady] = useState<boolean>(false);

  // Reference Pokédex preference (National Pokédex by default, hydrated on mount to avoid SSR mismatch)
  const [selectedDexId, setSelectedDexId] = useState<string>("national");
  const [filterBySelectedDex, setFilterBySelectedDex] = useState<boolean>(false);

  const [filters, setFilters] = useState<PokedexFilters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>("dex-asc");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonEntry | null>(
    null
  );
  const [recentlyToggledId, setRecentlyToggledId] = useState<number | null>(
    null
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      const id = Date.now();
      setToast({ id, text, tone });
      window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3200);
    },
    []
  );

  // Load catalog + official regional Pokédex definitions + local collection
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const [catalogData, dexDefsData, collectionRecord] = await Promise.all([
          loadPokedexCatalog(),
          loadPokedexDefinitions(),
          loadCollection(),
        ]);

        if (!active) return;

        const validIdSet = new Set(catalogData.pokemon.map((p) => p.id));
        const sanitizedOwned = collectionRecord.ownedIds.filter((id) =>
          validIdSet.has(id)
        );

        const savedDexId = readSelectedDexPreference();
        const savedFilterByDex = readFilterByDexPreference();

        setCatalog(catalogData.pokemon);
        setPokedexDefs(dexDefsData.pokedexes);
        setTotalSpecies(catalogData.totalSpecies);
        setOwnedIds(new Set(sanitizedOwned));
        setSelectedDexId(savedDexId);
        setFilterBySelectedDex(
          savedDexId !== "national" &&
            savedDexId !== LIVING_FORMS_DEX_ID &&
            savedFilterByDex
        );
        setCollectionReady(true);
        setIsLoading(false);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os dados da Pokédex."
        );
        setIsLoading(false);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Maps for fast O(1) lookup
  const validIdSet = useMemo(
    () => new Set(catalog.map((p) => p.id)),
    [catalog]
  );

  const entryById = useMemo(() => {
    const map = new Map<number, PokemonEntry>();
    for (const p of catalog) map.set(p.id, p);
    return map;
  }, [catalog]);

  const baseByDex = useMemo(() => {
    const map = new Map<number, PokemonEntry>();
    for (const p of catalog) {
      if (p.isDefault) map.set(p.dexNumber, p);
    }
    return map;
  }, [catalog]);

  const formsByDex = useMemo(() => {
    const map = new Map<number, PokemonEntry[]>();
    for (const p of catalog) {
      const list = map.get(p.dexNumber);
      if (list) list.push(p);
      else map.set(p.dexNumber, [p]);
    }
    return map;
  }, [catalog]);

  // Set of owned species (dexNumber): a species counts as owned if its base or any regional/special form is owned
  const ownedSpeciesSet = useMemo(() => {
    const species = new Set<number>();
    for (const id of ownedIds) {
      const entry = entryById.get(id);
      if (entry) species.add(entry.dexNumber);
    }
    return species;
  }, [ownedIds, entryById]);

  // Active Pokédex definition (defaults safely to National Pokédex)
  const activeDexDef = useMemo<PokedexDefinition | null>(() => {
    if (selectedDexId === LIVING_FORMS_DEX_ID) return null;
    const exact = pokedexDefs.find((d) => d.id === selectedDexId);
    if (exact) return exact;
    return pokedexDefs.find((d) => d.id === "national") ?? null;
  }, [pokedexDefs, selectedDexId]);

  const isRegionalDexActive = Boolean(
    activeDexDef && activeDexDef.id !== "national"
  );

  // Official regional Pokédex entry number map (speciesId -> regional entryNumber)
  const regionalEntryMap = useMemo(() => {
    if (!isRegionalDexActive || !activeDexDef) return null;
    const map = new Map<number, number>();
    for (const [speciesId, entryNum] of activeDexDef.entries) {
      if (!map.has(speciesId)) {
        map.set(speciesId, entryNum);
      }
    }
    return map;
  }, [isRegionalDexActive, activeDexDef]);

  // Reference Pokédex selector handler (never touches ownedIds!)
  const handleSelectDex = useCallback((dexId: string) => {
    setSelectedDexId(dexId);
    writeSelectedDexPreference(dexId);
    if (dexId === "national" || dexId === LIVING_FORMS_DEX_ID) {
      setFilterBySelectedDex(false);
      writeFilterByDexPreference(false);
    }
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleToggleFilterByDex = useCallback((enabled: boolean) => {
    setFilterBySelectedDex(enabled);
    writeFilterByDexPreference(enabled);
    setVisibleCount(PAGE_SIZE);
  }, []);

  // Instant toggle with automatic dual-layer persistence
  const toggleOwned = useCallback((pokemon: PokemonEntry) => {
    setOwnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(pokemon.id)) {
        next.delete(pokemon.id);
      } else {
        next.add(pokemon.id);
      }
      void saveCollection(next);
      return next;
    });

    setRecentlyToggledId(pokemon.id);
    window.setTimeout(() => {
      setRecentlyToggledId((cur) => (cur === pokemon.id ? null : cur));
    }, 450);
  }, []);

  // Import collection (replace or merge)
  const applyImportedIds = useCallback(
    (incomingIds: number[], mode: "replace" | "merge") => {
      setOwnedIds((prev) => {
        const next =
          mode === "merge"
            ? new Set([...prev, ...incomingIds])
            : new Set(incomingIds);
        void saveCollection(next);
        return next;
      });

      showToast(
        mode === "merge"
          ? `Coleção mesclada com sucesso (${incomingIds.length} registros importados).`
          : `Coleção restaurada com sucesso (${incomingIds.length} Pokémon marcados).`,
        "success"
      );
    },
    [showToast]
  );

  const updateFilter = useCallback(
    <K extends keyof PokedexFilters>(key: K, value: PokedexFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setVisibleCount(PAGE_SIZE);
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    if (filterBySelectedDex) {
      setFilterBySelectedDex(false);
      writeFilterByDexPreference(false);
    }
    setVisibleCount(PAGE_SIZE);
  }, [filterBySelectedDex]);

  const handleSortChange = useCallback((nextSort: SortOption) => {
    setSortBy(nextSort);
    setVisibleCount(PAGE_SIZE);
  }, []);

  // Active map passed to filter/sort only when user toggles "Filtrar lista pela Pokédex"
  const activeGridDexMap =
    filterBySelectedDex && regionalEntryMap ? regionalEntryMap : null;

  const filteredAndSorted = useMemo(() => {
    const filtered = filterPokemon(
      catalog,
      filters,
      ownedIds,
      activeGridDexMap
    );
    return sortPokemon(filtered, sortBy, ownedIds, activeGridDexMap);
  }, [catalog, filters, sortBy, ownedIds, activeGridDexMap]);

  const visiblePokemon = useMemo(
    () => filteredAndSorted.slice(0, visibleCount),
    [filteredAndSorted, visibleCount]
  );

  const hasMore = visibleCount < filteredAndSorted.length;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  }, []);

  // Progress stats calculated accurately from the selected reference Pokédex
  const stats = useMemo(() => {
    let specialTotal = 0;
    let specialOwned = 0;
    for (const p of catalog) {
      if (!p.isDefault) {
        specialTotal += 1;
        if (ownedIds.has(p.id)) specialOwned += 1;
      }
    }

    let dexId = selectedDexId;
    let dexName = "National Pokédex";
    let dexShortName = "National";
    let dexSubtitle = "Todas as espécies oficiais (#0001–#1025)";
    let total = totalSpecies;
    let owned = ownedSpeciesSet.size;

    if (selectedDexId === LIVING_FORMS_DEX_ID) {
      dexId = LIVING_FORMS_DEX_ID;
      dexName = "Coleção Completa (Todas as Formas)";
      dexShortName = "Todas as Formas";
      dexSubtitle = "National Pokédex + Megas, Regionais, Gigantamax e Alternativas";
      total = catalog.length;
      owned = ownedIds.size;
    } else if (activeDexDef) {
      dexId = activeDexDef.id;
      dexName = activeDexDef.name;
      dexShortName = activeDexDef.shortName;
      dexSubtitle = activeDexDef.subtitle;

      // Count unique species registered in this official Pokédex
      const uniqueDexSpecies = new Set<number>();
      for (const [speciesId] of activeDexDef.entries) {
        uniqueDexSpecies.add(speciesId);
      }
      total = uniqueDexSpecies.size;
      let dexOwned = 0;
      for (const speciesId of uniqueDexSpecies) {
        if (ownedSpeciesSet.has(speciesId)) dexOwned += 1;
      }
      owned = dexOwned;
    }

    const missing = Math.max(0, total - owned);
    const percentage = total > 0 ? (owned / total) * 100 : 0;

    // Official regional Pokédex quick summary cards (using real PokéAPI entries!)
    const byRegionalDex: RegionalDexProgressStat[] = pokedexDefs
      .filter((d) => d.group === "regional")
      .map((dex) => {
        const uniqueSp = new Set<number>();
        for (const [sp] of dex.entries) uniqueSp.add(sp);
        let regOwned = 0;
        for (const sp of uniqueSp) {
          if (ownedSpeciesSet.has(sp)) regOwned += 1;
        }
        const regTotal = uniqueSp.size;
        return {
          dexId: dex.id,
          label: dex.shortName,
          subtitle: dex.subtitle,
          total: regTotal,
          owned: regOwned,
          percent: regTotal > 0 ? (regOwned / regTotal) * 100 : 0,
        };
      });

    return {
      dexId,
      dexName,
      dexShortName,
      dexSubtitle,
      total,
      owned,
      missing,
      percentage,
      totalSpecies,
      totalCatalogEntries: catalog.length,
      totalMarkedEntries: ownedIds.size,
      nationalOwned: ownedSpeciesSet.size,
      specialTotal,
      specialOwned,
      byRegionalDex,
    };
  }, [
    catalog,
    ownedIds,
    ownedSpeciesSet,
    pokedexDefs,
    selectedDexId,
    activeDexDef,
    totalSpecies,
  ]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.collection !== "all") count += 1;
    if (filters.type !== "all") count += 1;
    if (filters.generation !== "all") count += 1;
    if (filters.region !== "all") count += 1;
    if (filters.specialForm !== "all") count += 1;
    if (filterBySelectedDex && isRegionalDexActive) count += 1;
    return count;
  }, [filters, filterBySelectedDex, isRegionalDexActive]);

  return {
    catalog,
    pokedexDefs,
    validIdSet,
    baseByDex,
    formsByDex,
    isLoading,
    collectionReady,
    error,
    ownedIds,
    selectedDexId: stats.dexId,
    isRegionalDexActive,
    filterBySelectedDex,
    regionalEntryMap,
    filters,
    sortBy,
    filteredTotal: filteredAndSorted.length,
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
  };
}
