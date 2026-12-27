import type {
  EvolutionNode,
  GameMoveGroup,
  MoveDamageClass,
  PokedexCatalog,
  PokedexDefinitionsPayload,
  PokemonEntry,
  PokemonMoveEntry,
  PokemonMovesRecord,
  PokemonRichDetail,
  PokemonType,
} from "@/types/pokemon";
import {
  MOVE_LEARN_METHOD_META,
  POKEMON_TYPES,
  getVersionGroupLabel,
} from "./constants";
import {
  readCachedCatalog,
  readCachedDetail,
  readCachedMoves,
  readCachedPokedexes,
  writeCachedCatalog,
  writeCachedDetail,
  writeCachedMoves,
  writeCachedPokedexes,
} from "./storage";

const CATALOG_URL = "/data/pokedex.json";
const CATALOG_VERSION = "1.0.0";
const POKEDEXES_URL = "/data/pokedexes.json";
const POKEDEXES_VERSION = "1.0.0";
const GRAPHQL_ENDPOINT = "https://graphql.pokeapi.co/v1beta2";

const inFlightMoves = new Map<number, Promise<PokemonMovesRecord>>();

const HABITAT_PT: Record<string, string> = {
  cave: "Caverna",
  forest: "Floresta",
  grassland: "Campo",
  mountain: "Montanha",
  rare: "Raro",
  "rough-terrain": "Terreno Acidentado",
  sea: "Oceano",
  urban: "Urbano",
  "waters-edge": "Beira d'Água",
};

function formatAbilityName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function cleanFlavorText(text: string): string {
  return text.replace(/[\n\r\f]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

interface RawEvoDetail {
  min_level?: number | null;
  item?: { name: string } | null;
  trigger?: { name: string } | null;
  min_happiness?: number | null;
  time_of_day?: string;
}

interface RawEvoChainLink {
  species: { name: string; url: string };
  evolution_details: RawEvoDetail[];
  evolves_to: RawEvoChainLink[];
}

function formatEvoTrigger(details?: RawEvoDetail[]): string | undefined {
  const d = details?.[0];
  if (!d) return undefined;
  if (d.min_level) return `Nível ${d.min_level}`;
  if (d.item?.name) return formatAbilityName(d.item.name);
  if (d.min_happiness) {
    return d.time_of_day
      ? `Amizade (${d.time_of_day === "day" ? "Dia" : "Noite"})`
      : "Amizade";
  }
  if (d.trigger?.name === "trade") return "Troca";
  return undefined;
}

function flattenEvolutionStages(
  root: RawEvoChainLink,
  byDex: Map<number, PokemonEntry>
): EvolutionNode[][] {
  const stages: EvolutionNode[][] = [];

  function walk(node: RawEvoChainLink, depth: number) {
    const dexNumber = extractIdFromUrl(node.species.url);
    if (!stages[depth]) stages[depth] = [];

    const existing = stages[depth].some((n) => n.dexNumber === dexNumber);
    if (!existing && dexNumber > 0) {
      const catalogEntry = byDex.get(dexNumber);
      stages[depth].push({
        dexNumber,
        name: catalogEntry?.speciesName || formatAbilityName(node.species.name),
        image:
          catalogEntry?.image ||
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexNumber}.png`,
        trigger: formatEvoTrigger(node.evolution_details),
      });
    }

    for (const child of node.evolves_to || []) {
      walk(child, depth + 1);
    }
  }

  walk(root, 0);
  return stages;
}

/**
 * Loads the complete Pokédex catalog from IndexedDB cache first,
 * falling back to the static pre-built JSON bundle (no runtime PokéAPI waterfall).
 */
export async function loadPokedexCatalog(): Promise<PokedexCatalog> {
  const cached = await readCachedCatalog();
  if (cached && cached.version === CATALOG_VERSION && cached.pokemon.length >= 1025) {
    return cached;
  }

  const res = await fetch(CATALOG_URL, { cache: "force-cache" });
  if (!res.ok) {
    throw new Error(`Falha ao carregar o catálogo da Pokédex (${res.status})`);
  }

  const data = (await res.json()) as PokedexCatalog;
  void writeCachedCatalog(data);
  return data;
}

/**
 * Lazily fetches rich details (description, abilities, evolution chain, cry) from PokéAPI
 * when a user opens a Pokémon modal, caching the response permanently in IndexedDB.
 */
export async function loadPokemonRichDetail(
  pokemon: PokemonEntry,
  baseByDex: Map<number, PokemonEntry>
): Promise<PokemonRichDetail> {
  const cached = await readCachedDetail(pokemon.id);
  if (cached) return cached;

  const [pokemonRes, speciesRes] = await Promise.all([
    fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.id}`),
    fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemon.dexNumber}`),
  ]);

  let abilities: PokemonRichDetail["abilities"] = [];
  let cryUrl: string | null = null;

  if (pokemonRes.ok) {
    const pData = await pokemonRes.json();
    abilities = (pData.abilities || []).map(
      (a: { ability: { name: string }; is_hidden: boolean }) => ({
        name: formatAbilityName(a.ability.name),
        isHidden: Boolean(a.is_hidden),
      })
    );
    cryUrl = pData.cries?.latest || pData.cries?.legacy || null;
  }

  let description = "";
  let captureRate: number | null = null;
  let habitat: string | null = null;
  let evolutionChain: EvolutionNode[][] = [];

  if (speciesRes.ok) {
    const sData = await speciesRes.json();
    captureRate = typeof sData.capture_rate === "number" ? sData.capture_rate : null;
    habitat = sData.habitat?.name
      ? HABITAT_PT[sData.habitat.name] || formatAbilityName(sData.habitat.name)
      : null;

    const entries = (sData.flavor_text_entries || []) as {
      flavor_text: string;
      language: { name: string };
    }[];

    const ptEntry = entries.find((e) => e.language.name === "pt-br");
    const enEntry = [...entries].reverse().find((e) => e.language.name === "en");
    if (ptEntry) {
      description = cleanFlavorText(ptEntry.flavor_text);
    } else if (enEntry) {
      description = cleanFlavorText(enEntry.flavor_text);
    }

    if (sData.evolution_chain?.url) {
      try {
        const evoRes = await fetch(sData.evolution_chain.url);
        if (evoRes.ok) {
          const evoData = await evoRes.json();
          if (evoData.chain) {
            evolutionChain = flattenEvolutionStages(evoData.chain, baseByDex);
          }
        }
      } catch {
        // Non-critical: modal still works without evolution chain
      }
    }
  }

  const detail: PokemonRichDetail = {
    id: pokemon.id,
    dexNumber: pokemon.dexNumber,
    description:
      description ||
      "Informações adicionais indisponíveis no momento para este Pokémon.",
    abilities,
    evolutionChain,
    captureRate,
    habitat,
    cryUrl,
    fetchedAt: new Date().toISOString(),
  };

  void writeCachedDetail(detail);
  return detail;
}

/**
 * Loads official national & regional Pokédex definitions from IndexedDB cache first,
 * falling back to the pre-synced static JSON bundle.
 */
export async function loadPokedexDefinitions(): Promise<PokedexDefinitionsPayload> {
  const cached = await readCachedPokedexes();
  if (
    cached &&
    cached.version === POKEDEXES_VERSION &&
    cached.pokedexes.length > 0
  ) {
    return cached;
  }

  const res = await fetch(POKEDEXES_URL, { cache: "force-cache" });
  if (!res.ok) {
    throw new Error(
      `Falha ao carregar definições das Pokédex regionais (${res.status})`
    );
  }

  const data = (await res.json()) as PokedexDefinitionsPayload;
  void writeCachedPokedexes(data);
  return data;
}

const POKEMON_MOVES_QUERY = `
query PokemonMoves($id: Int!) {
  pokemonmove(where: { pokemon_id: { _eq: $id } }) {
    level
    movelearnmethod {
      name
    }
    versiongroup {
      id
      name
      generation_id
      order
    }
    move {
      id
      name
      power
      accuracy
      pp
      type {
        name
      }
      movedamageclass {
        name
      }
      movenames(where: { language_id: { _in: [9, 13] } }) {
        name
        language_id
      }
    }
  }
}
`;

interface RawGraphQLMoveRow {
  level: number;
  movelearnmethod?: { name: string } | null;
  versiongroup?: {
    id: number;
    name: string;
    generation_id: number;
    order?: number | null;
  } | null;
  move?: {
    id: number;
    name: string;
    power: number | null;
    accuracy: number | null;
    pp: number | null;
    type?: { name: string } | null;
    movedamageclass?: { name: string } | null;
    movenames?: { name: string; language_id: number }[];
  } | null;
}

function isPokemonType(value: string): value is PokemonType {
  return value in POKEMON_TYPES;
}

function isMoveDamageClass(value: string): value is MoveDamageClass {
  return value === "physical" || value === "special" || value === "status";
}

function getMethodPriority(method: string): number {
  return MOVE_LEARN_METHOD_META[method]?.priority ?? 99;
}

/**
 * Fetches all moves learned by a specific Pokémon across all games in a single
 * PokéAPI GraphQL query, caching the normalized result permanently in IndexedDB.
 * Only called on-demand when the user accesses the "Golpes e movimentos" section.
 */
export async function loadPokemonMoves(
  pokemonId: number
): Promise<PokemonMovesRecord> {
  const cached = await readCachedMoves(pokemonId);
  if (cached) return cached;

  const existingPromise = inFlightMoves.get(pokemonId);
  if (existingPromise) return existingPromise;

  const requestPromise = (async () => {
    const res = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: POKEMON_MOVES_QUERY,
        variables: { id: pokemonId },
      }),
    });

    if (!res.ok) {
      throw new Error(
        `Não foi possível consultar os golpes na PokéAPI (HTTP ${res.status}).`
      );
    }

    const json = (await res.json()) as {
      data?: { pokemonmove?: RawGraphQLMoveRow[] };
      errors?: { message: string }[];
    };

    if (json.errors?.length || !json.data?.pokemonmove) {
      throw new Error(
        "A PokéAPI retornou um erro ao carregar os golpes deste Pokémon."
      );
    }

    const byGame = new Map<
      string,
      {
        versionGroup: string;
        versionGroupId: number;
        generationId: number;
        order: number;
        seenKeys: Set<string>;
        methods: Set<string>;
        moves: PokemonMoveEntry[];
      }
    >();

    const uniqueMoveIds = new Set<number>();

    for (const row of json.data.pokemonmove) {
      const vg = row.versiongroup;
      const mv = row.move;
      const learnMethod = row.movelearnmethod?.name;
      if (!vg || !mv || !learnMethod) continue;

      let bucket = byGame.get(vg.name);
      if (!bucket) {
        bucket = {
          versionGroup: vg.name,
          versionGroupId: vg.id,
          generationId: vg.generation_id || 1,
          order: vg.order ?? vg.id,
          seenKeys: new Set<string>(),
          methods: new Set<string>(),
          moves: [],
        };
        byGame.set(vg.name, bucket);
      }

      const level = typeof row.level === "number" ? row.level : 0;
      const dedupeKey = `${mv.id}:${learnMethod}:${level}`;
      if (bucket.seenKeys.has(dedupeKey)) continue;
      bucket.seenKeys.add(dedupeKey);

      const ptName = mv.movenames?.find((n) => n.language_id === 13)?.name;
      const enName = mv.movenames?.find((n) => n.language_id === 9)?.name;
      const displayName = ptName || enName || formatAbilityName(mv.name);

      const rawType = mv.type?.name || "normal";
      const type: PokemonType = isPokemonType(rawType) ? rawType : "normal";

      const rawClass = mv.movedamageclass?.name || "";
      const damageClass: MoveDamageClass | null = isMoveDamageClass(rawClass)
        ? rawClass
        : null;

      bucket.methods.add(learnMethod);
      uniqueMoveIds.add(mv.id);
      bucket.moves.push({
        moveId: mv.id,
        slug: mv.name,
        name: displayName,
        type,
        damageClass,
        power: typeof mv.power === "number" && mv.power > 0 ? mv.power : null,
        accuracy:
          typeof mv.accuracy === "number" && mv.accuracy > 0
            ? mv.accuracy
            : null,
        pp: typeof mv.pp === "number" && mv.pp > 0 ? mv.pp : null,
        learnMethod,
        level,
        versionGroup: vg.name,
      });
    }

    const games: GameMoveGroup[] = Array.from(byGame.values())
      .map((bucket) => {
        bucket.moves.sort((a, b) => {
          const mpDiff =
            getMethodPriority(a.learnMethod) - getMethodPriority(b.learnMethod);
          if (mpDiff !== 0) return mpDiff;
          if (a.learnMethod === "level-up" && b.learnMethod === "level-up") {
            if (a.level !== b.level) return a.level - b.level;
          }
          return a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" });
        });

        const availableMethods = Array.from(bucket.methods).sort(
          (a, b) => getMethodPriority(a) - getMethodPriority(b)
        );

        return {
          versionGroup: bucket.versionGroup,
          versionGroupId: bucket.versionGroupId,
          generationId: bucket.generationId,
          order: bucket.order,
          gameLabel: getVersionGroupLabel(bucket.versionGroup),
          moves: bucket.moves,
          availableMethods,
        };
      })
      // Order games from newest generation/release to classic
      .sort((a, b) => {
        if (b.generationId !== a.generationId) {
          return b.generationId - a.generationId;
        }
        return b.order - a.order;
      });

    const record: PokemonMovesRecord = {
      pokemonId,
      games,
      totalUniqueMoves: uniqueMoveIds.size,
      fetchedAt: new Date().toISOString(),
    };

    void writeCachedMoves(record);
    return record;
  })();

  inFlightMoves.set(pokemonId, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightMoves.delete(pokemonId);
  }
}
