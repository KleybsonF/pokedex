import type { CollectionExportFile } from "@/types/pokemon";

export interface ImportValidationResult {
  valid: boolean;
  ownedIds: number[];
  ignoredCount: number;
  error?: string;
}

export function createCollectionExport(
  ownedIds: Iterable<number>
): CollectionExportFile {
  const sorted = Array.from(new Set(ownedIds)).sort((a, b) => a - b);
  return {
    app: "pokedex-collection-tracker",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    totalOwned: sorted.length,
    ownedIds: sorted,
  };
}

export function downloadCollectionJson(ownedIds: Iterable<number>): void {
  const payload = createCollectionExport(ownedIds);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `pokedex-colecao-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Validates imported JSON text against known Pokédex catalog IDs,
 * preventing corrupted or malformed payloads from damaging the user's collection.
 */
export function validateCollectionImport(
  rawText: string,
  validCatalogIds: Set<number>
): ImportValidationResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      valid: false,
      ownedIds: [],
      ignoredCount: 0,
      error: "O arquivo JSON está vazio.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      valid: false,
      ownedIds: [],
      ignoredCount: 0,
      error: "JSON inválido. Verifique se o arquivo não foi alterado ou corrompido.",
    };
  }

  let candidateIds: unknown;

  if (Array.isArray(parsed)) {
    candidateIds = parsed;
  } else if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.ownedIds)) {
      candidateIds = obj.ownedIds;
    } else if (Array.isArray(obj.pokemonIds)) {
      candidateIds = obj.pokemonIds;
    } else {
      return {
        valid: false,
        ownedIds: [],
        ignoredCount: 0,
        error:
          'Formato não reconhecido. O arquivo precisa conter o campo "ownedIds" (lista de IDs numéricos).',
      };
    }
  } else {
    return {
      valid: false,
      ownedIds: [],
      ignoredCount: 0,
      error: "Estrutura JSON incompatível com backup de coleção Pokédex.",
    };
  }

  if (!Array.isArray(candidateIds)) {
    return {
      valid: false,
      ownedIds: [],
      ignoredCount: 0,
      error: "A lista de Pokémon possuídos não é válida.",
    };
  }

  const validIds = new Set<number>();
  let ignoredCount = 0;

  for (const item of candidateIds) {
    if (
      typeof item === "number" &&
      Number.isInteger(item) &&
      validCatalogIds.has(item)
    ) {
      validIds.add(item);
    } else {
      ignoredCount += 1;
    }
  }

  if (candidateIds.length > 0 && validIds.size === 0) {
    return {
      valid: false,
      ownedIds: [],
      ignoredCount,
      error:
        "Nenhum ID de Pokémon válido foi encontrado neste arquivo. Importação cancelada para proteger sua coleção.",
    };
  }

  return {
    valid: true,
    ownedIds: Array.from(validIds).sort((a, b) => a - b),
    ignoredCount,
  };
}
