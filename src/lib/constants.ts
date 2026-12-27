import type {
  FormCategory,
  PokemonType,
  RegionSlug,
  SortOption,
  SpecialFormFilter,
} from "@/types/pokemon";

export interface TypeStyleMeta {
  id: PokemonType;
  labelPt: string;
  labelEn: string;
  hex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  softBgClass: string;
}

export const POKEMON_TYPES: Record<PokemonType, TypeStyleMeta> = {
  normal: {
    id: "normal",
    labelPt: "Normal",
    labelEn: "Normal",
    hex: "#9099A1",
    bgClass: "bg-[#9099A1]",
    textClass: "text-white",
    borderClass: "border-[#9099A1]/40",
    softBgClass: "bg-[#9099A1]/15",
  },
  fire: {
    id: "fire",
    labelPt: "Fogo",
    labelEn: "Fire",
    hex: "#F0712B",
    bgClass: "bg-[#F0712B]",
    textClass: "text-white",
    borderClass: "border-[#F0712B]/40",
    softBgClass: "bg-[#F0712B]/15",
  },
  water: {
    id: "water",
    labelPt: "Água",
    labelEn: "Water",
    hex: "#3B8CE5",
    bgClass: "bg-[#3B8CE5]",
    textClass: "text-white",
    borderClass: "border-[#3B8CE5]/40",
    softBgClass: "bg-[#3B8CE5]/15",
  },
  electric: {
    id: "electric",
    labelPt: "Elétrico",
    labelEn: "Electric",
    hex: "#E5B81B",
    bgClass: "bg-[#E5B81B]",
    textClass: "text-slate-950",
    borderClass: "border-[#E5B81B]/45",
    softBgClass: "bg-[#E5B81B]/18",
  },
  grass: {
    id: "grass",
    labelPt: "Planta",
    labelEn: "Grass",
    hex: "#46B04F",
    bgClass: "bg-[#46B04F]",
    textClass: "text-white",
    borderClass: "border-[#46B04F]/40",
    softBgClass: "bg-[#46B04F]/15",
  },
  ice: {
    id: "ice",
    labelPt: "Gelo",
    labelEn: "Ice",
    hex: "#4CC2B6",
    bgClass: "bg-[#4CC2B6]",
    textClass: "text-slate-950",
    borderClass: "border-[#4CC2B6]/40",
    softBgClass: "bg-[#4CC2B6]/15",
  },
  fighting: {
    id: "fighting",
    labelPt: "Lutador",
    labelEn: "Fighting",
    hex: "#CE3D55",
    bgClass: "bg-[#CE3D55]",
    textClass: "text-white",
    borderClass: "border-[#CE3D55]/40",
    softBgClass: "bg-[#CE3D55]/15",
  },
  poison: {
    id: "poison",
    labelPt: "Venenoso",
    labelEn: "Poison",
    hex: "#9E53C6",
    bgClass: "bg-[#9E53C6]",
    textClass: "text-white",
    borderClass: "border-[#9E53C6]/40",
    softBgClass: "bg-[#9E53C6]/15",
  },
  ground: {
    id: "ground",
    labelPt: "Terrestre",
    labelEn: "Ground",
    hex: "#CE7A3E",
    bgClass: "bg-[#CE7A3E]",
    textClass: "text-white",
    borderClass: "border-[#CE7A3E]/40",
    softBgClass: "bg-[#CE7A3E]/15",
  },
  flying: {
    id: "flying",
    labelPt: "Voador",
    labelEn: "Flying",
    hex: "#7E9AE0",
    bgClass: "bg-[#7E9AE0]",
    textClass: "text-white",
    borderClass: "border-[#7E9AE0]/40",
    softBgClass: "bg-[#7E9AE0]/15",
  },
  psychic: {
    id: "psychic",
    labelPt: "Psíquico",
    labelEn: "Psychic",
    hex: "#EC5B76",
    bgClass: "bg-[#EC5B76]",
    textClass: "text-white",
    borderClass: "border-[#EC5B76]/40",
    softBgClass: "bg-[#EC5B76]/15",
  },
  bug: {
    id: "bug",
    labelPt: "Inseto",
    labelEn: "Bug",
    hex: "#8BB72C",
    bgClass: "bg-[#8BB72C]",
    textClass: "text-white",
    borderClass: "border-[#8BB72C]/40",
    softBgClass: "bg-[#8BB72C]/15",
  },
  rock: {
    id: "rock",
    labelPt: "Pedra",
    labelEn: "Rock",
    hex: "#B8A569",
    bgClass: "bg-[#B8A569]",
    textClass: "text-slate-950",
    borderClass: "border-[#B8A569]/40",
    softBgClass: "bg-[#B8A569]/15",
  },
  ghost: {
    id: "ghost",
    labelPt: "Fantasma",
    labelEn: "Ghost",
    hex: "#5C68AE",
    bgClass: "bg-[#5C68AE]",
    textClass: "text-white",
    borderClass: "border-[#5C68AE]/40",
    softBgClass: "bg-[#5C68AE]/15",
  },
  dragon: {
    id: "dragon",
    labelPt: "Dragão",
    labelEn: "Dragon",
    hex: "#266EC9",
    bgClass: "bg-[#266EC9]",
    textClass: "text-white",
    borderClass: "border-[#266EC9]/40",
    softBgClass: "bg-[#266EC9]/15",
  },
  dark: {
    id: "dark",
    labelPt: "Sombrio",
    labelEn: "Dark",
    hex: "#595467",
    bgClass: "bg-[#595467]",
    textClass: "text-white",
    borderClass: "border-[#595467]/40",
    softBgClass: "bg-[#595467]/15",
  },
  steel: {
    id: "steel",
    labelPt: "Aço",
    labelEn: "Steel",
    hex: "#588DA3",
    bgClass: "bg-[#588DA3]",
    textClass: "text-white",
    borderClass: "border-[#588DA3]/40",
    softBgClass: "bg-[#588DA3]/15",
  },
  fairy: {
    id: "fairy",
    labelPt: "Fada",
    labelEn: "Fairy",
    hex: "#E682C9",
    bgClass: "bg-[#E682C9]",
    textClass: "text-slate-950",
    borderClass: "border-[#E682C9]/40",
    softBgClass: "bg-[#E682C9]/15",
  },
};

export const POKEMON_TYPE_LIST: TypeStyleMeta[] = Object.values(POKEMON_TYPES);

export const GENERATIONS: { id: number; label: string; range: string }[] = [
  { id: 1, label: "Geração I", range: "#0001–#0151" },
  { id: 2, label: "Geração II", range: "#0152–#0251" },
  { id: 3, label: "Geração III", range: "#0252–#0386" },
  { id: 4, label: "Geração IV", range: "#0387–#0493" },
  { id: 5, label: "Geração V", range: "#0494–#0649" },
  { id: 6, label: "Geração VI", range: "#0650–#0721" },
  { id: 7, label: "Geração VII", range: "#0722–#0809" },
  { id: 8, label: "Geração VIII", range: "#0810–#0905" },
  { id: 9, label: "Geração IX", range: "#0906–#1025" },
];

export const REGIONS: { id: RegionSlug; label: string }[] = [
  { id: "kanto", label: "Kanto" },
  { id: "johto", label: "Johto" },
  { id: "hoenn", label: "Hoenn" },
  { id: "sinnoh", label: "Sinnoh" },
  { id: "unova", label: "Unova" },
  { id: "kalos", label: "Kalos" },
  { id: "alola", label: "Alola" },
  { id: "galar", label: "Galar" },
  { id: "hisui", label: "Hisui" },
  { id: "paldea", label: "Paldea" },
];

export const REGION_LABELS: Record<RegionSlug, string> = Object.fromEntries(
  REGIONS.map((r) => [r.id, r.label])
) as Record<RegionSlug, string>;

export const SPECIAL_FORM_OPTIONS: { id: SpecialFormFilter; label: string }[] = [
  { id: "all", label: "Todas as formas" },
  { id: "default", label: "Apenas formas base (National Dex)" },
  { id: "special-any", label: "Todas as formas especiais" },
  { id: "mega", label: "Mega Evoluções" },
  { id: "regional", label: "Formas Regionais (Todas)" },
  { id: "regional-alola", label: "Regional — Alola" },
  { id: "regional-galar", label: "Regional — Galar" },
  { id: "regional-hisui", label: "Regional — Hisui" },
  { id: "regional-paldea", label: "Regional — Paldea" },
  { id: "gmax", label: "Gigantamax" },
  { id: "primal", label: "Reversão Primitiva" },
  { id: "alternate", label: "Formas Alternativas" },
  { id: "legendary-mythical", label: "Lendários e Míticos" },
];

export const FORM_CATEGORY_META: Record<
  FormCategory,
  { label: string; badgeClass: string }
> = {
  default: {
    label: "Base",
    badgeClass:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  mega: {
    label: "Mega",
    badgeClass:
      "bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-400/30",
  },
  regional: {
    label: "Regional",
    badgeClass:
      "bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-400/30",
  },
  gmax: {
    label: "Gigantamax",
    badgeClass:
      "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-400/30",
  },
  primal: {
    label: "Primitivo",
    badgeClass:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/30",
  },
  alternate: {
    label: "Alternativa",
    badgeClass:
      "bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-400/30",
  },
};

export const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: "dex-asc", label: "Número Pokédex (crescente)" },
  { id: "dex-desc", label: "Número Pokédex (decrescente)" },
  { id: "name-asc", label: "Nome (A–Z)" },
  { id: "name-desc", label: "Nome (Z–A)" },
  { id: "owned-first", label: "Possuídos primeiro" },
  { id: "missing-first", label: "Não possuídos primeiro" },
];

export const STAT_META: {
  key: "hp" | "attack" | "defense" | "spAtk" | "spDef" | "speed";
  label: string;
  short: string;
  color: string;
}[] = [
  { key: "hp", label: "PS (HP)", short: "HP", color: "#22C55E" },
  { key: "attack", label: "Ataque", short: "ATK", color: "#EF4444" },
  { key: "defense", label: "Defesa", short: "DEF", color: "#F59E0B" },
  { key: "spAtk", label: "Atq. Especial", short: "SpA", color: "#3B82F6" },
  { key: "spDef", label: "Def. Especial", short: "SpD", color: "#8B5CF6" },
  { key: "speed", label: "Velocidade", short: "VEL", color: "#EC4899" },
];

export function formatDexNumber(dexNumber: number): string {
  return `#${String(dexNumber).padStart(4, "0")}`;
}

export function formatRegionalDexNumber(entryNumber: number): string {
  return `#${String(entryNumber).padStart(3, "0")}`;
}

export const VERSION_GROUP_LABELS: Record<
  string,
  { label: string; shortLabel: string; generation: number }
> = {
  "red-blue": { label: "Red / Blue", shortLabel: "RB", generation: 1 },
  yellow: { label: "Yellow", shortLabel: "Y", generation: 1 },
  "red-green-japan": {
    label: "Red / Green (JP)",
    shortLabel: "RG",
    generation: 1,
  },
  "blue-japan": { label: "Blue (JP)", shortLabel: "B", generation: 1 },
  "gold-silver": { label: "Gold / Silver", shortLabel: "GS", generation: 2 },
  crystal: { label: "Crystal", shortLabel: "C", generation: 2 },
  "ruby-sapphire": {
    label: "Ruby / Sapphire",
    shortLabel: "RS",
    generation: 3,
  },
  emerald: { label: "Emerald", shortLabel: "E", generation: 3 },
  "firered-leafgreen": {
    label: "FireRed / LeafGreen",
    shortLabel: "FRLG",
    generation: 3,
  },
  colosseum: { label: "Colosseum", shortLabel: "COL", generation: 3 },
  xd: { label: "XD: Gale of Darkness", shortLabel: "XD", generation: 3 },
  "diamond-pearl": {
    label: "Diamond / Pearl",
    shortLabel: "DP",
    generation: 4,
  },
  platinum: { label: "Platinum", shortLabel: "Pt", generation: 4 },
  "heartgold-soulsilver": {
    label: "HeartGold / SoulSilver",
    shortLabel: "HGSS",
    generation: 4,
  },
  "black-white": { label: "Black / White", shortLabel: "BW", generation: 5 },
  "black-2-white-2": {
    label: "Black 2 / White 2",
    shortLabel: "B2W2",
    generation: 5,
  },
  "x-y": { label: "X / Y", shortLabel: "XY", generation: 6 },
  "omega-ruby-alpha-sapphire": {
    label: "Omega Ruby / Alpha Sapphire",
    shortLabel: "ORAS",
    generation: 6,
  },
  "sun-moon": { label: "Sun / Moon", shortLabel: "SM", generation: 7 },
  "ultra-sun-ultra-moon": {
    label: "Ultra Sun / Ultra Moon",
    shortLabel: "USUM",
    generation: 7,
  },
  "lets-go-pikachu-lets-go-eevee": {
    label: "Let's Go, Pikachu! / Eevee!",
    shortLabel: "LGPE",
    generation: 7,
  },
  "sword-shield": {
    label: "Sword / Shield",
    shortLabel: "SwSh",
    generation: 8,
  },
  "the-isle-of-armor": {
    label: "Sword / Shield (Isle of Armor)",
    shortLabel: "IoA",
    generation: 8,
  },
  "the-crown-tundra": {
    label: "Sword / Shield (Crown Tundra)",
    shortLabel: "CT",
    generation: 8,
  },
  "brilliant-diamond-shining-pearl": {
    label: "Brilliant Diamond / Shining Pearl",
    shortLabel: "BDSP",
    generation: 8,
  },
  "legends-arceus": {
    label: "Legends: Arceus",
    shortLabel: "LA",
    generation: 8,
  },
  "scarlet-violet": {
    label: "Scarlet / Violet",
    shortLabel: "SV",
    generation: 9,
  },
  "the-teal-mask": {
    label: "Scarlet / Violet (The Teal Mask)",
    shortLabel: "TM",
    generation: 9,
  },
  "the-indigo-disk": {
    label: "Scarlet / Violet (The Indigo Disk)",
    shortLabel: "ID",
    generation: 9,
  },
  "legends-za": {
    label: "Legends: Z-A",
    shortLabel: "LZA",
    generation: 9,
  },
  "mega-dimension": {
    label: "Legends: Z-A (Mega Dimension)",
    shortLabel: "MD",
    generation: 9,
  },
  champions: {
    label: "Champions",
    shortLabel: "CH",
    generation: 9,
  },
};

export function getVersionGroupLabel(slug: string): string {
  const known = VERSION_GROUP_LABELS[slug];
  if (known) return known.label;
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const MOVE_LEARN_METHOD_META: Record<
  string,
  { label: string; shortLabel: string; priority: number }
> = {
  "level-up": { label: "Level Up", shortLabel: "Nível", priority: 1 },
  machine: { label: "TM / HM", shortLabel: "TM/HM", priority: 2 },
  egg: { label: "Egg Moves", shortLabel: "Egg", priority: 3 },
  tutor: { label: "Tutor", shortLabel: "Tutor", priority: 4 },
  reminder: { label: "Move Reminder", shortLabel: "Reminder", priority: 5 },
  "form-change": {
    label: "Mudança de Forma",
    shortLabel: "Forma",
    priority: 6,
  },
  train: { label: "Treinamento", shortLabel: "Treino", priority: 7 },
  "light-ball-egg": {
    label: "Egg (Light Ball)",
    shortLabel: "Egg Especial",
    priority: 8,
  },
  "stadium-surfing-pikachu": {
    label: "Pokémon Stadium",
    shortLabel: "Stadium",
    priority: 9,
  },
  "colosseum-purification": {
    label: "Purificação (Colosseum)",
    shortLabel: "Colosseum",
    priority: 10,
  },
  "xd-shadow": { label: "XD Shadow", shortLabel: "XD Shadow", priority: 11 },
  "xd-purification": {
    label: "Purificação (XD)",
    shortLabel: "XD",
    priority: 12,
  },
  "zygarde-cube": {
    label: "Zygarde Cube",
    shortLabel: "Zygarde Cube",
    priority: 13,
  },
};

export function getLearnMethodLabel(slug: string): string {
  const known = MOVE_LEARN_METHOD_META[slug];
  if (known) return known.label;
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const MOVE_DAMAGE_CLASS_META: Record<
  "physical" | "special" | "status",
  { label: string; badgeClass: string }
> = {
  physical: {
    label: "Physical",
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30",
  },
  special: {
    label: "Special",
    badgeClass:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30",
  },
  status: {
    label: "Status",
    badgeClass:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-400/30",
  },
};
