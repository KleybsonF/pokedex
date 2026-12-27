import type {
  PokedexFilters,
  PokemonEntry,
  SortOption,
} from "@/types/pokemon";
import { POKEMON_TYPES } from "./constants";

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterPokemon(
  catalog: PokemonEntry[],
  filters: PokedexFilters,
  ownedSet: Set<number>,
  activeDexEntryMap?: Map<number, number> | null
): PokemonEntry[] {
  const query = normalizeText(filters.search);
  const numericQuery = query.replace(/^#/, "");
  const isPureNumber = /^\d+$/.test(numericQuery);
  const parsedNumber = isPureNumber ? Number(numericQuery) : null;

  return catalog.filter((pokemon) => {
    // 0. Optional active regional Pokédex filter
    if (activeDexEntryMap && !activeDexEntryMap.has(pokemon.dexNumber)) {
      return false;
    }

    // 1. Collection filter
    const isOwned = ownedSet.has(pokemon.id);
    if (filters.collection === "owned" && !isOwned) return false;
    if (filters.collection === "missing" && isOwned) return false;

    // 2. Type filter
    if (filters.type !== "all" && !pokemon.types.includes(filters.type)) {
      return false;
    }

    // 3. Generation filter
    if (
      filters.generation !== "all" &&
      pokemon.generation !== filters.generation
    ) {
      return false;
    }

    // 4. Region filter
    if (filters.region !== "all" && pokemon.region !== filters.region) {
      return false;
    }

    // 5. Special form filter
    if (filters.specialForm !== "all") {
      switch (filters.specialForm) {
        case "default":
          if (!pokemon.isDefault) return false;
          break;
        case "special-any":
          if (pokemon.isDefault) return false;
          break;
        case "mega":
          if (pokemon.formCategory !== "mega") return false;
          break;
        case "regional":
          if (pokemon.formCategory !== "regional") return false;
          break;
        case "regional-alola":
          if (pokemon.regionalForm !== "alola") return false;
          break;
        case "regional-galar":
          if (pokemon.regionalForm !== "galar") return false;
          break;
        case "regional-hisui":
          if (pokemon.regionalForm !== "hisui") return false;
          break;
        case "regional-paldea":
          if (pokemon.regionalForm !== "paldea") return false;
          break;
        case "gmax":
          if (pokemon.formCategory !== "gmax") return false;
          break;
        case "primal":
          if (pokemon.formCategory !== "primal") return false;
          break;
        case "alternate":
          if (pokemon.formCategory !== "alternate") return false;
          break;
        case "legendary-mythical":
          if (!pokemon.isLegendary && !pokemon.isMythical) return false;
          break;
      }
    }

    // 6. Search filter (PT name, EN name, slug, dex number or regional dex number, or type name)
    if (query) {
      if (isPureNumber && parsedNumber !== null) {
        const paddedDex = String(pokemon.dexNumber).padStart(4, "0");
        const rawDex = String(pokemon.dexNumber);
        const regionalNum = activeDexEntryMap?.get(pokemon.dexNumber);
        const matchesRegional =
          regionalNum !== undefined &&
          (regionalNum === parsedNumber ||
            String(regionalNum).padStart(3, "0").includes(numericQuery));

        if (
          pokemon.dexNumber === parsedNumber ||
          paddedDex.includes(numericQuery) ||
          rawDex.startsWith(numericQuery) ||
          matchesRegional
        ) {
          return true;
        }
        return false;
      }

      const namePt = normalizeText(pokemon.name);
      const nameEn = normalizeText(pokemon.nameEn);
      const slug = normalizeText(pokemon.slug);
      const formLabel = pokemon.formLabel ? normalizeText(pokemon.formLabel) : "";

      if (
        namePt.includes(query) ||
        nameEn.includes(query) ||
        slug.includes(query) ||
        formLabel.includes(query)
      ) {
        return true;
      }

      // Also allow searching by type name in PT or EN
      const matchesType = pokemon.types.some((t) => {
        const meta = POKEMON_TYPES[t];
        return (
          normalizeText(meta.labelPt).includes(query) ||
          normalizeText(meta.labelEn).includes(query)
        );
      });
      if (matchesType) return true;

      return false;
    }

    return true;
  });
}

export function sortPokemon(
  items: PokemonEntry[],
  sortBy: SortOption,
  ownedSet: Set<number>,
  activeDexEntryMap?: Map<number, number> | null
): PokemonEntry[] {
  const copy = [...items];

  const getOrderNumber = (p: PokemonEntry) => {
    if (activeDexEntryMap) {
      const regNum = activeDexEntryMap.get(p.dexNumber);
      if (regNum !== undefined) return regNum;
    }
    return p.dexNumber;
  };

  const compareDex = (a: PokemonEntry, b: PokemonEntry) => {
    const aNum = getOrderNumber(a);
    const bNum = getOrderNumber(b);
    if (aNum !== bNum) return aNum - bNum;
    if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
    return a.id - b.id;
  };

  copy.sort((a, b) => {
    switch (sortBy) {
      case "dex-asc":
        return compareDex(a, b);
      case "dex-desc": {
        const aNum = getOrderNumber(a);
        const bNum = getOrderNumber(b);
        if (aNum !== bNum) return bNum - aNum;
        if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
        return a.id - b.id;
      }
      case "name-asc": {
        const cmp = a.name.localeCompare(b.name, "pt-BR", {
          sensitivity: "base",
        });
        return cmp !== 0 ? cmp : compareDex(a, b);
      }
      case "name-desc": {
        const cmp = b.name.localeCompare(a.name, "pt-BR", {
          sensitivity: "base",
        });
        return cmp !== 0 ? cmp : compareDex(a, b);
      }
      case "owned-first": {
        const aOwned = ownedSet.has(a.id) ? 0 : 1;
        const bOwned = ownedSet.has(b.id) ? 0 : 1;
        if (aOwned !== bOwned) return aOwned - bOwned;
        return compareDex(a, b);
      }
      case "missing-first": {
        const aMissing = ownedSet.has(a.id) ? 1 : 0;
        const bMissing = ownedSet.has(b.id) ? 1 : 0;
        if (aMissing !== bMissing) return aMissing - bMissing;
        return compareDex(a, b);
      }
    }
  });

  return copy;
}
