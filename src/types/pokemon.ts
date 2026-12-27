export type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

export type FormCategory =
  | "default"
  | "mega"
  | "regional"
  | "gmax"
  | "primal"
  | "alternate";

export type RegionalFormSlug = "alola" | "galar" | "hisui" | "paldea";

export type RegionSlug =
  | "kanto"
  | "johto"
  | "hoenn"
  | "sinnoh"
  | "unova"
  | "kalos"
  | "alola"
  | "galar"
  | "hisui"
  | "paldea";

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
  total: number;
}

export interface PokemonEntry {
  id: number;
  dexNumber: number;
  slug: string;
  name: string;
  nameEn: string;
  speciesName: string;
  formLabel?: string;
  formCategory: FormCategory;
  regionalForm?: RegionalFormSlug;
  isDefault: boolean;
  isLegendary: boolean;
  isMythical: boolean;
  isBaby: boolean;
  generation: number;
  region: RegionSlug;
  types: PokemonType[];
  stats: PokemonStats;
  height: number; // decimeters
  weight: number; // hectograms
  image: string;
  fallbackImage?: string;
  shinyImage?: string;
  genus?: string;
}

export interface PokedexCatalog {
  version: string;
  generatedAt: string;
  source: string;
  totalSpecies: number;
  totalEntries: number;
  pokemon: PokemonEntry[];
}

export interface EvolutionNode {
  dexNumber: number;
  name: string;
  image: string;
  trigger?: string;
}

export interface PokemonRichDetail {
  id: number;
  dexNumber: number;
  description: string;
  abilities: {
    name: string;
    isHidden: boolean;
  }[];
  evolutionChain: EvolutionNode[][];
  captureRate: number | null;
  habitat: string | null;
  cryUrl: string | null;
  fetchedAt: string;
}

export type CollectionFilter = "all" | "owned" | "missing";

export type SpecialFormFilter =
  | "all"
  | "default"
  | "special-any"
  | "mega"
  | "regional"
  | "regional-alola"
  | "regional-galar"
  | "regional-hisui"
  | "regional-paldea"
  | "gmax"
  | "primal"
  | "alternate"
  | "legendary-mythical";

export type SortOption =
  | "dex-asc"
  | "dex-desc"
  | "name-asc"
  | "name-desc"
  | "owned-first"
  | "missing-first";

export interface PokedexFilters {
  search: string;
  collection: CollectionFilter;
  type: PokemonType | "all";
  generation: number | "all";
  region: RegionSlug | "all";
  specialForm: SpecialFormFilter;
}

export interface CollectionRecord {
  schemaVersion: number;
  updatedAt: string;
  ownedIds: number[];
}

export interface CollectionExportFile {
  app: "pokedex-collection-tracker";
  schemaVersion: number;
  exportedAt: string;
  totalOwned: number;
  ownedIds: number[];
}

export type PokedexGroup = "default" | "regional" | "expanded";

export interface PokedexDefinition {
  id: string;
  pokeapiId?: number;
  name: string;
  shortName: string;
  subtitle: string;
  group: PokedexGroup;
  region: RegionSlug | null;
  total: number;
  /** Compact [speciesId, officialEntryNumber] pairs from PokéAPI */
  entries: [number, number][];
}

export interface PokedexDefinitionsPayload {
  version: string;
  generatedAt: string;
  source: string;
  pokedexes: PokedexDefinition[];
}

export type MoveDamageClass = "physical" | "special" | "status";

export interface PokemonMoveEntry {
  moveId: number;
  slug: string;
  name: string;
  type: PokemonType;
  damageClass: MoveDamageClass | null;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  learnMethod: string;
  level: number;
  versionGroup: string;
}

export interface GameMoveGroup {
  versionGroup: string;
  versionGroupId: number;
  generationId: number;
  order: number;
  gameLabel: string;
  moves: PokemonMoveEntry[];
  availableMethods: string[];
}

export interface PokemonMovesRecord {
  pokemonId: number;
  games: GameMoveGroup[];
  totalUniqueMoves: number;
  fetchedAt: string;
}
