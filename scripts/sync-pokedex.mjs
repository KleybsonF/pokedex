#!/usr/bin/env node
/**
 * Syncs the full National Pokédex + Mega, Regional, Gigantamax, Primal, and Alternate forms
 * from PokéAPI GraphQL v1beta2 into public/data/pokedex.json.
 *
 * Run with: npm run sync-data
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(__dirname, "../public/data/pokedex.json");
const POKEDEXES_OUTPUT_PATH = path.resolve(__dirname, "../public/data/pokedexes.json");
const GRAPHQL_ENDPOINT = "https://graphql.pokeapi.co/v1beta2";

// Official PokéAPI regional & national Pokédexes to sync (preserving exact PokéAPI entry numbers)
const CURATED_POKEDEXES = [
  { slug: "national", name: "National Pokédex", shortName: "National", group: "default", region: null, subtitle: "Todas as espécies oficiais (#0001–#1025)" },
  { slug: "kanto", name: "Pokédex de Kanto", shortName: "Kanto", group: "regional", region: "kanto", subtitle: "Red / Blue / Yellow / FireRed / LeafGreen" },
  { slug: "original-johto", name: "Pokédex de Johto", shortName: "Johto", group: "regional", region: "johto", subtitle: "Gold / Silver / Crystal" },
  { slug: "updated-johto", name: "Pokédex de Johto (HGSS)", shortName: "Johto (HGSS)", group: "expanded", region: "johto", subtitle: "HeartGold / SoulSilver" },
  { slug: "hoenn", name: "Pokédex de Hoenn", shortName: "Hoenn", group: "regional", region: "hoenn", subtitle: "Ruby / Sapphire / Emerald" },
  { slug: "updated-hoenn", name: "Pokédex de Hoenn (ORAS)", shortName: "Hoenn (ORAS)", group: "expanded", region: "hoenn", subtitle: "Omega Ruby / Alpha Sapphire" },
  { slug: "original-sinnoh", name: "Pokédex de Sinnoh", shortName: "Sinnoh", group: "regional", region: "sinnoh", subtitle: "Diamond / Pearl / BDSP" },
  { slug: "extended-sinnoh", name: "Pokédex de Sinnoh Estendida", shortName: "Sinnoh (Platinum)", group: "expanded", region: "sinnoh", subtitle: "Platinum" },
  { slug: "original-unova", name: "Pokédex de Unova", shortName: "Unova", group: "regional", region: "unova", subtitle: "Black / White" },
  { slug: "updated-unova", name: "Pokédex de Unova (B2W2)", shortName: "Unova (B2W2)", group: "expanded", region: "unova", subtitle: "Black 2 / White 2" },
  { slug: "kalos-central", name: "Pokédex de Kalos — Central", shortName: "Kalos Central", group: "regional", region: "kalos", subtitle: "X / Y (Central)" },
  { slug: "kalos-coastal", name: "Pokédex de Kalos — Litoral", shortName: "Kalos Litoral", group: "expanded", region: "kalos", subtitle: "X / Y (Coastal)" },
  { slug: "kalos-mountain", name: "Pokédex de Kalos — Montanha", shortName: "Kalos Montanha", group: "expanded", region: "kalos", subtitle: "X / Y (Mountain)" },
  { slug: "original-alola", name: "Pokédex de Alola", shortName: "Alola", group: "regional", region: "alola", subtitle: "Sun / Moon" },
  { slug: "updated-alola", name: "Pokédex de Alola (USUM)", shortName: "Alola (USUM)", group: "expanded", region: "alola", subtitle: "Ultra Sun / Ultra Moon" },
  { slug: "galar", name: "Pokédex de Galar", shortName: "Galar", group: "regional", region: "galar", subtitle: "Sword / Shield" },
  { slug: "isle-of-armor", name: "Galar — Ilha da Armadura", shortName: "Ilha da Armadura", group: "expanded", region: "galar", subtitle: "Sword / Shield DLC" },
  { slug: "crown-tundra", name: "Galar — Tundra da Coroa", shortName: "Tundra da Coroa", group: "expanded", region: "galar", subtitle: "Sword / Shield DLC" },
  { slug: "hisui", name: "Pokédex de Hisui", shortName: "Hisui", group: "regional", region: "hisui", subtitle: "Legends: Arceus" },
  { slug: "paldea", name: "Pokédex de Paldea", shortName: "Paldea", group: "regional", region: "paldea", subtitle: "Scarlet / Violet" },
  { slug: "kitakami", name: "Paldea — Kitakami", shortName: "Kitakami", group: "expanded", region: "paldea", subtitle: "The Teal Mask DLC" },
  { slug: "blueberry", name: "Paldea — Academia Blueberry", shortName: "Blueberry", group: "expanded", region: "paldea", subtitle: "The Indigo Disk DLC" },
];

const POKEDEXES_QUERY = `
query RegionalPokedexes($slugs: [String!]!) {
  pokedex(where: { name: { _in: $slugs } }) {
    id
    name
    pokemondexnumbers(order_by: { pokedex_number: asc }) {
      pokedex_number
      pokemon_species_id
    }
  }
}
`;

const QUERY = `
query FullPokedex {
  pokemonspecies(order_by: { id: asc }) {
    id
    name
    generation_id
    is_legendary
    is_mythical
    is_baby
    pokemonspeciesnames(where: { language_id: { _in: [9, 13] } }) {
      name
      genus
      language_id
    }
    pokemons(order_by: { id: asc }) {
      id
      name
      is_default
      height
      weight
      pokemontypes(order_by: { slot: asc }) {
        type {
          name
        }
      }
      pokemonstats {
        base_stat
        stat {
          name
        }
      }
      pokemonforms(order_by: { id: asc }) {
        form_name
        is_mega
        is_battle_only
        pokemonformnames(where: { language_id: { _in: [9, 13] } }) {
          name
          pokemon_name
          language_id
        }
      }
      pokemonsprites {
        sprites
      }
    }
  }
}
`;

// Official Portuguese species name overrides (most Pokémon names are shared across EN/PT-BR)
const PT_SPECIES_OVERRIDES = {
  "type-null": "Código: Nulo",
};

// Portuguese translations for common form labels
const FORM_TRANSLATIONS = {
  // Regional
  alola: "Alola",
  galar: "Galar",
  hisui: "Hisui",
  paldea: "Paldea",
  "paldea-combat-breed": "Paldea (Raça Combate)",
  "paldea-blaze-breed": "Paldea (Raça Ígnea)",
  "paldea-aqua-breed": "Paldea (Raça Aquática)",

  // Mega & Primal
  mega: "Mega",
  "mega-x": "Mega X",
  "mega-y": "Mega Y",
  "mega-z": "Mega Z",
  "mega-male": "Mega (Macho)",
  "mega-female": "Mega (Fêmea)",
  primal: "Primitivo",
  gmax: "Gigantamax",

  // Alternate / Special
  attack: "Forma Ataque",
  defense: "Forma Defesa",
  speed: "Forma Velocidade",
  sandy: "Manto Arenoso",
  trash: "Manto Lixo",
  sky: "Forma Céu",
  origin: "Forma Origem",
  heat: "Calor",
  wash: "Lavagem",
  frost: "Congelamento",
  fan: "Ventilador",
  mow: "Corte",
  sunny: "Forma Ensolarada",
  rainy: "Forma Chuvosa",
  snowy: "Forma Nevada",
  "blue-striped": "Listra Azul",
  "white-striped": "Listra Branca",
  zen: "Modo Zen",
  "galar-zen": "Galar (Modo Zen)",
  pirouette: "Forma Pirueta",
  therian: "Forma Therian",
  black: "Kyurem Preto",
  white: "Kyurem Branco",
  resolute: "Forma Resoluta",
  female: "Fêmea",
  blade: "Forma Lâmina",
  small: "Tamanho Pequeno",
  large: "Tamanho Grande",
  super: "Tamanho Super",
  unbound: "Libertado",
  "10": "Forma 10%",
  "10-power-construct": "10% (Construção de Poder)",
  "50-power-construct": "50% (Construção de Poder)",
  complete: "Forma Completa",
  "pom-pom": "Estilo Pom-Pom",
  pau: "Estilo Pa'u",
  sensu: "Estilo Sensu",
  midnight: "Forma Meia-Noite",
  dusk: "Forma Crepúsculo",
  school: "Forma Cardume",
  ash: "Ash-Greninja",
  "battle-bond": "Vínculo de Batalha",
  busted: "Desmascarado",
  "dusk-mane": "Juba Crepuscular",
  "dawn-wings": "Asas da Alvorada",
  ultra: "Ultra",
  original: "Cor Original",
  "original-mega": "Mega (Cor Original)",
  "low-key": "Forma Grave",
  "amped-gmax": "Gigantamax",
  "low-key-gmax": "Gigantamax (Grave)",
  noice: "Rosto Sem Gelo",
  hangry: "Modo Faminto",
  crowned: "Forma Coroada",
  eternamax: "Eternamax",
  "rapid-strike": "Estilo Golpe Fluido",
  "single-strike-gmax": "Gigantamax (Golpe Único)",
  "rapid-strike-gmax": "Gigantamax (Golpe Fluido)",
  ice: "Cavaleiro Glacial",
  shadow: "Cavaleiro Espectral",
  bloodmoon: "Lua Sangrenta",
  hero: "Forma Herói",
  droopy: "Forma Caída",
  stretchy: "Forma Esticada",
  "curly-mega": "Mega (Forma Curvada)",
  "droopy-mega": "Mega (Forma Caída)",
  "stretchy-mega": "Mega (Forma Esticada)",
  "three-segment": "Três Segmentos",
  "family-of-three": "Família de Três",
  "blue-plumage": "Plumagem Azul",
  "yellow-plumage": "Plumagem Amarela",
  "white-plumage": "Plumagem Branca",
  roaming: "Forma Errante",
  "wellspring-mask": "Máscara Nascente",
  "hearthflame-mask": "Máscara Fornalha",
  "cornerstone-mask": "Máscara Alicerce",
  terastal: "Forma Terastal",
  stellar: "Forma Estelar",
  eternal: "Flor Eterna",
  "original-cap": "Boné Original",
  "hoenn-cap": "Boné de Hoenn",
  "sinnoh-cap": "Boné de Sinnoh",
  "unova-cap": "Boné de Unova",
  "kalos-cap": "Boné de Kalos",
  "alola-cap": "Boné de Alola",
  "partner-cap": "Boné Parceiro",
  "world-cap": "Boné Mundial",
  "rock-star": "Roqueira",
  belle: "Bela",
  "pop-star": "Pop Star",
  phd: "Doutora",
  libre: "Luchadora",
  cosplay: "Cosplay",
  starter: "Parceiro",
  "gulping": "Engolindo",
  "gorging": "Devorando",
  "dada": "Dada",
  "red-meteor": "Meteoro",
  "orange-meteor": "Meteoro Laranja",
  "yellow-meteor": "Meteoro Amarelo",
  "green-meteor": "Meteoro Verde",
  "blue-meteor": "Meteoro Azul",
  "indigo-meteor": "Meteoro Índigo",
  "violet-meteor": "Meteoro Violeta",
  orange: "Núcleo Laranja",
  yellow: "Núcleo Amarelo",
  green: "Núcleo Verde",
  blue: "Núcleo Azul",
  indigo: "Núcleo Índigo",
  violet: "Núcleo Violeta",
};

const GEN_TO_REGION = {
  1: "kanto",
  2: "johto",
  3: "hoenn",
  4: "sinnoh",
  5: "unova",
  6: "kalos",
  7: "alola",
  8: "galar",
  9: "paldea",
};

// Uncollectible boss / ride posture duplicates with no distinct collectible form
const EXCLUDED_SLUGS = new Set([
  "koraidon-limited-build",
  "koraidon-sprinting-build",
  "koraidon-swimming-build",
  "koraidon-gliding-build",
  "miraidon-low-power-mode",
  "miraidon-drive-mode",
  "miraidon-aquatic-mode",
  "miraidon-glide-mode",
  "minior-orange-meteor",
  "minior-yellow-meteor",
  "minior-green-meteor",
  "minior-blue-meteor",
  "minior-indigo-meteor",
  "minior-violet-meteor",
  "greninja-battle-bond",
  "zygarde-10-power-construct",
  "zygarde-50-power-construct",
  "rockruff-own-tempo",
  "pikachu-cosplay",
  "scatterbug",
]);

function titleCase(str) {
  return str
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getRegionForBaseSpecies(speciesId, generationId) {
  // Hisui Pokémon (Wyrdeer #899 through Enamorus #905)
  if (speciesId >= 899 && speciesId <= 905) {
    return "hisui";
  }
  return GEN_TO_REGION[generationId] || "kanto";
}

function classifyForm(pokemon, species) {
  if (pokemon.is_default) {
    return {
      formCategory: "default",
      regionalForm: undefined,
      formSuffix: "",
      region: getRegionForBaseSpecies(species.id, species.generation_id),
      generation: species.generation_id,
    };
  }

  const slug = pokemon.name;
  const form = pokemon.pokemonforms?.[0];
  const formName = form?.form_name || slug.replace(`${species.name}-`, "");

  // Mega Evolutions
  if (form?.is_mega || slug.includes("-mega")) {
    return {
      formCategory: "mega",
      regionalForm: undefined,
      formSuffix: formName || slug.replace(`${species.name}-`, ""),
      region: getRegionForBaseSpecies(species.id, species.generation_id),
      generation: pokemon.id >= 10278 ? 9 : 6,
    };
  }

  // Primal Reversion
  if (slug.endsWith("-primal")) {
    return {
      formCategory: "primal",
      regionalForm: undefined,
      formSuffix: "primal",
      region: "hoenn",
      generation: 6,
    };
  }

  // Gigantamax
  if (slug.includes("-gmax")) {
    return {
      formCategory: "gmax",
      regionalForm: undefined,
      formSuffix: formName || "gmax",
      region: "galar",
      generation: 8,
    };
  }

  // Regional forms
  if (slug.includes("-alola")) {
    return {
      formCategory: "regional",
      regionalForm: "alola",
      formSuffix: formName || "alola",
      region: "alola",
      generation: 7,
    };
  }
  if (slug.includes("-galar")) {
    return {
      formCategory: "regional",
      regionalForm: "galar",
      formSuffix: formName || "galar",
      region: "galar",
      generation: 8,
    };
  }
  if (slug.includes("-hisui")) {
    return {
      formCategory: "regional",
      regionalForm: "hisui",
      formSuffix: formName || "hisui",
      region: "hisui",
      generation: 8,
    };
  }
  if (slug.includes("-paldea")) {
    return {
      formCategory: "regional",
      regionalForm: "paldea",
      formSuffix: formName || slug.replace(`${species.name}-`, ""),
      region: "paldea",
      generation: 9,
    };
  }

  // Other special / alternate forms
  return {
    formCategory: "alternate",
    regionalForm: undefined,
    formSuffix: formName || slug.replace(`${species.name}-`, ""),
    region: getRegionForBaseSpecies(species.id, species.generation_id),
    generation: species.generation_id,
  };
}

function buildNames(species, pokemon, classification) {
  const ptSpeciesObj = species.pokemonspeciesnames?.find((n) => n.language_id === 13);
  const enSpeciesObj = species.pokemonspeciesnames?.find((n) => n.language_id === 9);
  const baseEn = enSpeciesObj?.name || titleCase(species.name);
  const basePt =
    PT_SPECIES_OVERRIDES[species.name] || ptSpeciesObj?.name || baseEn;
  const genus = enSpeciesObj?.genus || "";

  if (pokemon.is_default) {
    return {
      name: basePt,
      nameEn: baseEn,
      speciesName: basePt,
      formLabel: undefined,
      genus,
    };
  }

  const form = pokemon.pokemonforms?.[0];
  const enFormObj = form?.pokemonformnames?.find((n) => n.language_id === 9);
  const suffix = classification.formSuffix;
  const translatedLabel = FORM_TRANSLATIONS[suffix] || titleCase(suffix);

  let namePt = `${basePt} (${translatedLabel})`;
  let nameEn = enFormObj?.pokemon_name || `${baseEn} (${titleCase(suffix)})`;

  if (classification.formCategory === "mega") {
    if (suffix === "mega") {
      namePt = `Mega ${basePt}`;
      nameEn = enFormObj?.pokemon_name || `Mega ${baseEn}`;
    } else if (suffix === "mega-x") {
      namePt = `Mega ${basePt} X`;
      nameEn = enFormObj?.pokemon_name || `Mega ${baseEn} X`;
    } else if (suffix === "mega-y") {
      namePt = `Mega ${basePt} Y`;
      nameEn = enFormObj?.pokemon_name || `Mega ${baseEn} Y`;
    } else if (suffix === "mega-z") {
      namePt = `Mega ${basePt} Z`;
      nameEn = enFormObj?.pokemon_name || `Mega ${baseEn} Z`;
    } else {
      namePt = `Mega ${basePt} (${translatedLabel.replace(/^Mega\s*/, "")})`;
      nameEn = enFormObj?.pokemon_name || `Mega ${baseEn} (${titleCase(suffix)})`;
    }
  } else if (classification.formCategory === "primal") {
    namePt = `${basePt} Primitivo`;
    nameEn = enFormObj?.pokemon_name || `Primal ${baseEn}`;
  } else if (classification.formCategory === "gmax") {
    const extra = suffix === "gmax" ? "" : ` (${translatedLabel.replace(/Gigantamax\s*/, "").replace(/[()]/g, "")})`;
    namePt = `${basePt} Gigantamax${extra}`;
    nameEn = enFormObj?.pokemon_name || `Gigantamax ${baseEn}`;
  } else if (classification.formCategory === "regional") {
    const regionLabel = {
      alola: "Alola",
      galar: "Galar",
      hisui: "Hisui",
      paldea: "Paldea",
    }[classification.regionalForm];

    if (suffix === classification.regionalForm) {
      namePt = `${basePt} de ${regionLabel}`;
    } else if (suffix.startsWith("paldea-")) {
      namePt = `${basePt} de ${translatedLabel}`;
    } else if (suffix === "galar-zen") {
      namePt = `${basePt} de Galar (Modo Zen)`;
    } else {
      namePt = `${basePt} de ${regionLabel} (${translatedLabel})`;
    }

    const regionAdjEn = {
      alola: "Alolan",
      galar: "Galarian",
      hisui: "Hisuian",
      paldea: "Paldean",
    }[classification.regionalForm];
    nameEn = enFormObj?.pokemon_name || `${regionAdjEn} ${baseEn}`;
  } else {
    // Alternate forms with iconic names
    if (pokemon.name === "kyurem-black") {
      namePt = "Kyurem Preto";
      nameEn = "Black Kyurem";
    } else if (pokemon.name === "kyurem-white") {
      namePt = "Kyurem Branco";
      nameEn = "White Kyurem";
    } else if (pokemon.name === "greninja-ash") {
      namePt = "Ash-Greninja";
      nameEn = "Ash-Greninja";
    } else if (pokemon.name === "necrozma-ultra") {
      namePt = "Ultra Necrozma";
      nameEn = "Ultra Necrozma";
    } else if (pokemon.name === "calyrex-ice") {
      namePt = "Calyrex Cavaleiro Glacial";
      nameEn = "Ice Rider Calyrex";
    } else if (pokemon.name === "calyrex-shadow") {
      namePt = "Calyrex Cavaleiro Espectral";
      nameEn = "Shadow Rider Calyrex";
    } else if (pokemon.name === "ursaluna-bloodmoon") {
      namePt = "Ursaluna Lua Sangrenta";
      nameEn = "Bloodmoon Ursaluna";
    }
  }

  return {
    name: namePt,
    nameEn,
    speciesName: basePt,
    formLabel: translatedLabel,
    genus,
  };
}

function extractStats(pokemonstats) {
  const map = {};
  for (const entry of pokemonstats || []) {
    map[entry.stat.name] = entry.base_stat;
  }
  const hp = map["hp"] || 0;
  const attack = map["attack"] || 0;
  const defense = map["defense"] || 0;
  const spAtk = map["special-attack"] || 0;
  const spDef = map["special-defense"] || 0;
  const speed = map["speed"] || 0;
  return {
    hp,
    attack,
    defense,
    spAtk,
    spDef,
    speed,
    total: hp + attack + defense + spAtk + spDef + speed,
  };
}

function extractImages(pokemon) {
  const sprites = pokemon.pokemonsprites?.[0]?.sprites || {};
  const official = sprites.other?.["official-artwork"]?.front_default || null;
  const officialShiny = sprites.other?.["official-artwork"]?.front_shiny || null;
  const home = sprites.other?.home?.front_default || null;
  const fallback = home || sprites.front_default || null;
  const primary =
    official ||
    home ||
    sprites.front_default ||
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;

  return {
    image: primary,
    fallbackImage: fallback && fallback !== primary ? fallback : undefined,
    shinyImage: officialShiny || sprites.other?.home?.front_shiny || undefined,
  };
}

async function main() {
  console.log("Fetching complete Pokédex catalog from PokéAPI GraphQL...");
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY }),
  });

  if (!response.ok) {
    throw new Error(`PokéAPI HTTP error: ${response.status} ${response.statusText}`);
  }

  const payload = await response.json();
  if (payload.errors) {
    throw new Error(`PokéAPI GraphQL errors: ${JSON.stringify(payload.errors)}`);
  }

  const speciesList = payload.data.pokemonspecies;
  const catalog = [];

  for (const species of speciesList) {
    for (const pokemon of species.pokemons) {
      // Skip non-collectible boss totem forms & ride postures
      if (!pokemon.is_default) {
        if (pokemon.name.includes("-totem") || EXCLUDED_SLUGS.has(pokemon.name)) {
          continue;
        }
      }

      const classification = classifyForm(pokemon, species);
      const names = buildNames(species, pokemon, classification);
      const types = pokemon.pokemontypes.map((t) => t.type.name);
      const stats = extractStats(pokemon.pokemonstats);
      const images = extractImages(pokemon);

      catalog.push({
        id: pokemon.id,
        dexNumber: species.id,
        slug: pokemon.name,
        name: names.name,
        nameEn: names.nameEn,
        speciesName: names.speciesName,
        ...(names.formLabel ? { formLabel: names.formLabel } : {}),
        formCategory: classification.formCategory,
        ...(classification.regionalForm
          ? { regionalForm: classification.regionalForm }
          : {}),
        isDefault: pokemon.is_default,
        isLegendary: species.is_legendary,
        isMythical: species.is_mythical,
        isBaby: species.is_baby,
        generation: classification.generation,
        region: classification.region,
        types,
        stats,
        height: pokemon.height,
        weight: pokemon.weight,
        image: images.image,
        ...(images.fallbackImage ? { fallbackImage: images.fallbackImage } : {}),
        ...(images.shinyImage ? { shinyImage: images.shinyImage } : {}),
        ...(names.genus ? { genus: names.genus } : {}),
      });
    }
  }

  // Sort cleanly by National Pokédex number, keeping default form first per species
  catalog.sort((a, b) => {
    if (a.dexNumber !== b.dexNumber) return a.dexNumber - b.dexNumber;
    if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
    return a.id - b.id;
  });

  const output = {
    version: "1.0.0",
    generatedAt: new Date().toISOString(),
    source: "PokéAPI (https://pokeapi.co/)",
    totalSpecies: speciesList.length,
    totalEntries: catalog.length,
    pokemon: catalog,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output), "utf-8");

  const statsByCategory = catalog.reduce((acc, p) => {
    acc[p.formCategory] = (acc[p.formCategory] || 0) + 1;
    return acc;
  }, {});
  const regionalBreakdown = catalog.reduce((acc, p) => {
    if (p.regionalForm) acc[p.regionalForm] = (acc[p.regionalForm] || 0) + 1;
    return acc;
  }, {});

  const sizeKB = (fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1);
  console.log(`✓ Saved ${catalog.length} Pokémon (${speciesList.length} species) to ${OUTPUT_PATH} (${sizeKB} KB)`);
  console.log("  Categories:", statsByCategory);
  console.log("  Regional forms:", regionalBreakdown);

  // Sync official regional & national Pokédex entry lists
  console.log("Fetching official regional Pokédex definitions from PokéAPI GraphQL...");
  const dexRes = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: POKEDEXES_QUERY,
      variables: { slugs: CURATED_POKEDEXES.map((d) => d.slug) },
    }),
  });

  if (!dexRes.ok) {
    throw new Error(`PokéAPI Pokédexes HTTP error: ${dexRes.status}`);
  }
  const dexPayload = await dexRes.json();
  if (dexPayload.errors) {
    throw new Error(`PokéAPI Pokédexes GraphQL errors: ${JSON.stringify(dexPayload.errors)}`);
  }

  const bySlug = new Map(dexPayload.data.pokedex.map((d) => [d.name, d]));
  const pokedexes = [];

  for (const meta of CURATED_POKEDEXES) {
    const raw = bySlug.get(meta.slug);
    if (!raw) continue;
    // Compact [speciesId, entryNumber] tuples ordered by official regional entry number
    const entries = raw.pokemondexnumbers.map((row) => [
      row.pokemon_species_id,
      row.pokedex_number,
    ]);
    pokedexes.push({
      id: meta.slug,
      pokeapiId: raw.id,
      name: meta.name,
      shortName: meta.shortName,
      subtitle: meta.subtitle,
      group: meta.group,
      region: meta.region,
      total: entries.length,
      entries,
    });
  }

  const dexOutput = {
    version: "1.0.0",
    generatedAt: new Date().toISOString(),
    source: "PokéAPI (https://pokeapi.co/)",
    pokedexes,
  };

  fs.writeFileSync(POKEDEXES_OUTPUT_PATH, JSON.stringify(dexOutput), "utf-8");
  const dexSizeKB = (fs.statSync(POKEDEXES_OUTPUT_PATH).size / 1024).toFixed(1);
  console.log(`✓ Saved ${pokedexes.length} official Pokédex definitions to ${POKEDEXES_OUTPUT_PATH} (${dexSizeKB} KB)`);
  for (const d of pokedexes) {
    console.log(`  - ${d.id}: ${d.total} entries (${d.name})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
