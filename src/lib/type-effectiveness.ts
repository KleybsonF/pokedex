import type { PokemonType } from "@/types/pokemon";

const ALL_TYPES: PokemonType[] = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

// Official Gen VI+ defensive matchup multipliers: ATTACKING_TYPE -> DEFENDING_TYPE -> multiplier
const TYPE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 2,
    bug: 2,
    rock: 0.5,
    dragon: 0.5,
    steel: 2,
  },
  water: {
    fire: 2,
    water: 0.5,
    grass: 0.5,
    ground: 2,
    rock: 2,
    dragon: 0.5,
  },
  electric: {
    water: 2,
    electric: 0.5,
    grass: 0.5,
    ground: 0,
    flying: 2,
    dragon: 0.5,
  },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 0.5,
    ground: 2,
    flying: 2,
    dragon: 2,
    steel: 0.5,
  },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: {
    grass: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
    fairy: 2,
  },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2,
  },
  flying: {
    electric: 0.5,
    grass: 2,
    fighting: 2,
    bug: 2,
    rock: 0.5,
    steel: 0.5,
  },
  psychic: {
    fighting: 2,
    poison: 2,
    psychic: 0.5,
    dark: 0,
    steel: 0.5,
  },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: {
    fire: 2,
    ice: 2,
    fighting: 0.5,
    ground: 0.5,
    flying: 2,
    bug: 2,
    steel: 0.5,
  },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: {
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    ice: 2,
    rock: 2,
    steel: 0.5,
    fairy: 2,
  },
  fairy: {
    fire: 0.5,
    fighting: 2,
    poison: 0.5,
    dragon: 2,
    dark: 2,
    steel: 0.5,
  },
};

export interface TypeMatchupItem {
  type: PokemonType;
  multiplier: number;
  label: string;
}

export interface DefensiveEffectiveness {
  weaknesses: TypeMatchupItem[];
  resistances: TypeMatchupItem[];
  immunities: TypeMatchupItem[];
}

function formatMultiplier(m: number): string {
  if (m === 0) return "0×";
  if (m === 0.25) return "¼×";
  if (m === 0.5) return "½×";
  if (m === 2) return "2×";
  if (m === 4) return "4×";
  return `${m}×`;
}

/**
 * Computes exact official Pokémon defensive weaknesses, resistances, and immunities
 * for any single-type or dual-type Pokémon.
 */
export function getDefensiveEffectiveness(
  defendingTypes: PokemonType[]
): DefensiveEffectiveness {
  const weaknesses: TypeMatchupItem[] = [];
  const resistances: TypeMatchupItem[] = [];
  const immunities: TypeMatchupItem[] = [];

  for (const attackingType of ALL_TYPES) {
    let multiplier = 1;
    const row = TYPE_CHART[attackingType];
    for (const defType of defendingTypes) {
      const factor = row[defType];
      if (factor !== undefined) {
        multiplier *= factor;
      }
    }

    if (multiplier === 0) {
      immunities.push({
        type: attackingType,
        multiplier,
        label: formatMultiplier(multiplier),
      });
    } else if (multiplier > 1) {
      weaknesses.push({
        type: attackingType,
        multiplier,
        label: formatMultiplier(multiplier),
      });
    } else if (multiplier < 1) {
      resistances.push({
        type: attackingType,
        multiplier,
        label: formatMultiplier(multiplier),
      });
    }
  }

  weaknesses.sort((a, b) => b.multiplier - a.multiplier);
  resistances.sort((a, b) => a.multiplier - b.multiplier);

  return { weaknesses, resistances, immunities };
}
