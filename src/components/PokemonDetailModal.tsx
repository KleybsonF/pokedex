"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  Compass,
  Info,
  Loader2,
  Ruler,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Volume2,
  Weight,
  X,
} from "lucide-react";
import type { PokemonEntry, PokemonRichDetail } from "@/types/pokemon";
import {
  FORM_CATEGORY_META,
  POKEMON_TYPES,
  REGION_LABELS,
  STAT_META,
  formatDexNumber,
  formatRegionalDexNumber,
} from "@/lib/constants";
import { getDefensiveEffectiveness } from "@/lib/type-effectiveness";
import { loadPokemonRichDetail } from "@/lib/pokeapi";
import { PokeballIcon, PokeballWatermark } from "./PokeballIcon";
import { PokemonImage } from "./PokemonImage";
import { PokemonMovesSection } from "./PokemonMovesSection";

interface PokemonDetailModalProps {
  pokemon: PokemonEntry | null;
  isOwned: boolean;
  ownedIds: Set<number>;
  relatedForms: PokemonEntry[];
  baseByDex: Map<number, PokemonEntry>;
  regionalEntryNumber?: number;
  activeDexShortName?: string;
  onClose: () => void;
  onToggleOwned: (pokemon: PokemonEntry) => void;
  onSelectPokemon: (pokemon: PokemonEntry) => void;
}

type ModalTab = "overview" | "moves";

export function PokemonDetailModal({
  pokemon,
  isOwned,
  ownedIds,
  relatedForms,
  baseByDex,
  regionalEntryNumber,
  activeDexShortName,
  onClose,
  onToggleOwned,
  onSelectPokemon,
}: PokemonDetailModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>("overview");
  const [shinyForId, setShinyForId] = useState<number | null>(null);
  const [pulseOwned, setPulseOwned] = useState(false);
  const [detailCache, setDetailCache] = useState<
    Record<number, PokemonRichDetail | "error">
  >({});

  const showShiny = pokemon ? shinyForId === pokemon.id : false;
  const cachedEntry = pokemon ? detailCache[pokemon.id] : undefined;
  const detail =
    cachedEntry && cachedEntry !== "error" ? cachedEntry : null;
  const loadingDetail = Boolean(pokemon && cachedEntry === undefined);

  const effectiveness = useMemo(
    () => (pokemon ? getDefensiveEffectiveness(pokemon.types) : null),
    [pokemon]
  );

  const handleClose = () => {
    setActiveTab("overview");
    onClose();
  };

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!pokemon) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveTab("overview");
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pokemon, onClose]);

  // Fetch cached/on-demand PokéAPI rich detail asynchronously
  useEffect(() => {
    if (!pokemon) return;
    if (detailCache[pokemon.id] !== undefined) return;
    let active = true;
    const targetId = pokemon.id;

    loadPokemonRichDetail(pokemon, baseByDex)
      .then((data) => {
        if (!active) return;
        setDetailCache((prev) => ({ ...prev, [targetId]: data }));
      })
      .catch(() => {
        if (!active) return;
        setDetailCache((prev) => ({ ...prev, [targetId]: "error" }));
      });

    return () => {
      active = false;
    };
  }, [pokemon, baseByDex, detailCache]);

  if (!pokemon) return null;

  const primaryType = POKEMON_TYPES[pokemon.types[0]] ?? POKEMON_TYPES.normal;
  const secondaryType = pokemon.types[1]
    ? POKEMON_TYPES[pokemon.types[1]]
    : primaryType;
  const formMeta = FORM_CATEGORY_META[pokemon.formCategory];
  const displayImage =
    showShiny && pokemon.shinyImage ? pokemon.shinyImage : pokemon.image;
  const baseSpeciesEntry = baseByDex.get(pokemon.dexNumber);

  const handleToggle = () => {
    onToggleOwned(pokemon);
    setPulseOwned(true);
    window.setTimeout(() => setPulseOwned(false), 500);
  };

  const playCry = () => {
    if (!detail?.cryUrl) return;
    try {
      const audio = new Audio(detail.cryUrl);
      audio.volume = 0.35;
      void audio.play();
    } catch {
      // Ignore autoplay restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pokemon-modal-title"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[28px] border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0f182c] shadow-2xl animate-modal-enter"
      >
        {/* Top Type-Colored Pokédex Accent Rail */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${primaryType.hex}, ${secondaryType.hex})`,
          }}
        />

        {/* Hero Specimen Stage */}
        <div
          className="relative px-5 sm:px-7 pt-5 pb-6 overflow-hidden pokedex-stripes"
          style={{
            background: `linear-gradient(145deg, ${primaryType.hex}2a 0%, ${secondaryType.hex}12 52%, transparent 100%)`,
          }}
        >
          {/* Decorative Pokéball Watermark */}
          <PokeballWatermark className="pointer-events-none absolute -right-10 -bottom-10 w-56 h-56 text-slate-900/[0.04] dark:text-white/[0.045]" />

          {/* Top Bar: Dex Identity & Close */}
          <div className="relative z-10 flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 bg-white/85 dark:bg-slate-950/75 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-slate-900/10 dark:border-white/10 shadow-xs">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span>{formatDexNumber(pokemon.dexNumber)}</span>
              </span>

              {regionalEntryNumber !== undefined && activeDexShortName && (
                <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-200 bg-blue-600/15 dark:bg-blue-500/25 border border-blue-500/30 px-2.5 py-1 rounded-xl">
                  {activeDexShortName}{" "}
                  {formatRegionalDexNumber(regionalEntryNumber)}
                </span>
              )}

              {!pokemon.isDefault && pokemon.formLabel && (
                <span
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold ${formMeta.badgeClass}`}
                >
                  {pokemon.formLabel}
                </span>
              )}
              {pokemon.isLegendary && (
                <span className="rounded-xl bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                  Lendário
                </span>
              )}
              {pokemon.isMythical && (
                <span className="rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/35 px-2.5 py-1 text-xs font-bold text-fuchsia-700 dark:text-fuchsia-300">
                  Mítico
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar painel de detalhes"
              className="rounded-xl p-2 bg-white/85 dark:bg-slate-900/85 border border-slate-200/90 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Specimen Showcase + Identification */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
            {/* Artwork Stage */}
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 shrink-0 flex items-center justify-center">
              <div
                className="absolute inset-4 rounded-full blur-3xl opacity-35"
                style={{ backgroundColor: primaryType.hex }}
                aria-hidden="true"
              />
              <div
                className="absolute bottom-2 w-28 h-4 rounded-full bg-slate-900/20 dark:bg-black/50 blur-md"
                aria-hidden="true"
              />
              <div className="relative z-10 w-full h-full">
                <PokemonImage
                  src={displayImage}
                  fallbackSrc={pokemon.fallbackImage}
                  dexNumber={pokemon.dexNumber}
                  alt={pokemon.name}
                  className="w-full h-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.22)] dark:drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)]"
                  priority
                />
              </div>

              {/* Media Badges: Shiny & Audio Cry */}
              <div className="absolute -bottom-1 right-0 z-20 flex items-center gap-1.5">
                {pokemon.shinyImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setShinyForId((prev) =>
                        prev === pokemon.id ? null : pokemon.id
                      )
                    }
                    title={showShiny ? "Ver versão normal" : "Ver versão Shiny"}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold border shadow-xs transition-all cursor-pointer ${
                      showShiny
                        ? "bg-amber-400 text-slate-950 border-amber-500"
                        : "bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Shiny</span>
                  </button>
                )}
                {detail?.cryUrl && (
                  <button
                    type="button"
                    onClick={playCry}
                    title="Ouvir som do Pokémon"
                    aria-label="Ouvir som do Pokémon"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-red-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Identification & Instant Collection Action */}
            <div className="flex-1 text-center sm:text-left min-w-0">
              <h2
                id="pokemon-modal-title"
                className="font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight"
              >
                {pokemon.name}
              </h2>
              {pokemon.nameEn !== pokemon.name && (
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  Nome internacional: {pokemon.nameEn}
                </p>
              )}
              {pokemon.genus && (
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">
                  {pokemon.genus}
                </p>
              )}

              {/* Types */}
              <div className="mt-3 flex items-center justify-center sm:justify-start flex-wrap gap-2">
                {pokemon.types.map((typeSlug) => {
                  const meta = POKEMON_TYPES[typeSlug];
                  return (
                    <span
                      key={typeSlug}
                      className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-xs ring-1 ring-inset ring-white/25 ${meta.bgClass} ${meta.textClass}`}
                    >
                      {meta.labelPt}
                    </span>
                  );
                })}
              </div>

              {/* Instant Ownership CTA */}
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleToggle}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition-all cursor-pointer ${
                    pulseOwned && isOwned ? "animate-capture-ring" : ""
                  } ${
                    isOwned
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/25"
                      : "bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/25"
                  }`}
                >
                  {isOwned ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Na sua coleção (clique para remover)</span>
                    </>
                  ) : (
                    <>
                      <PokeballIcon className="w-4 h-4" />
                      <span>Registrar na coleção</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Dossier Section Tabs */}
        <div className="sticky top-0 z-20 border-y border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#0f182c]/95 backdrop-blur-md px-5 sm:px-7">
          <div
            role="tablist"
            aria-label="Seções do Pokémon"
            className="flex gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "overview"
                  ? "border-red-600 text-red-600 dark:text-red-400"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Info className="w-4 h-4" />
              <span>Visão Geral</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "moves"}
              onClick={() => setActiveTab("moves")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === "moves"
                  ? "border-red-600 text-red-600 dark:text-red-400"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Swords className="w-4 h-4" />
              <span>Golpes e movimentos</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-7 space-y-6">
          {/* Coleção — Formas Disponíveis Switcher */}
          {relatedForms.length > 1 && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1325]/60 p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Formas disponíveis ({relatedForms.length})
                </h3>
                <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {relatedForms.filter((f) => ownedIds.has(f.id)).length}/
                  {relatedForms.length} na coleção
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedForms.map((form) => {
                  const active = form.id === pokemon.id;
                  const formOwned = ownedIds.has(form.id);
                  return (
                    <button
                      key={form.id}
                      type="button"
                      onClick={() => onSelectPokemon(form)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "border-red-500 bg-red-600/10 text-red-700 dark:text-red-300 ring-1 ring-red-500/30"
                          : "border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#10192d] text-slate-700 dark:text-slate-300 hover:border-blue-400/60 dark:hover:border-blue-500/60"
                      }`}
                    >
                      <PokeballIcon
                        filled={formOwned}
                        className={`w-3.5 h-3.5 ${
                          formOwned
                            ? "text-emerald-500"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      />
                      <span>{form.formLabel || "Forma Base"}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "overview" ? (
            <>
              {/* Identificação: Pokédex Readout + Physical Specs */}
              <div className="space-y-3">
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0b1325]/70 p-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Entrada da Pokédex
                    </h3>
                  </div>
                  {loadingDetail ? (
                    <div className="flex items-center gap-2 text-sm text-slate-400 py-1">
                      <Loader2 className="w-4 h-4 animate-spin text-red-500" />
                      <span>Consultando registro oficial na PokéAPI...</span>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {detail?.description ||
                        "Informações detalhadas temporariamente indisponíveis."}
                    </p>
                  )}
                </div>

                {/* Physical & Origin Specs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#10192d] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <Ruler className="w-3.5 h-3.5 text-blue-500" />
                      <span>Altura</span>
                    </div>
                    <p className="mt-1 font-mono text-base font-extrabold text-slate-900 dark:text-white">
                      {(pokemon.height / 10).toFixed(1)} m
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#10192d] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <Weight className="w-3.5 h-3.5 text-red-500" />
                      <span>Peso</span>
                    </div>
                    <p className="mt-1 font-mono text-base font-extrabold text-slate-900 dark:text-white">
                      {(pokemon.weight / 10).toFixed(1)} kg
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#10192d] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <Compass className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Região</span>
                    </div>
                    <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                      {REGION_LABELS[pokemon.region]}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#10192d] p-3">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Geração
                    </div>
                    <p className="mt-1 font-mono text-base font-extrabold text-slate-900 dark:text-white">
                      Gen {pokemon.generation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Características: Habilidades */}
              {detail && detail.abilities.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                    Habilidades
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {detail.abilities.map((ab) => (
                      <span
                        key={`${ab.name}-${ab.isHidden}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        <span>{ab.name}</span>
                        {ab.isHidden && (
                          <span className="rounded-md bg-blue-600/15 dark:bg-blue-500/25 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                            Oculta
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Características: Fraquezas, Resistências e Imunidades */}
              {effectiveness && (
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0b1325]/50 p-4 space-y-3.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Fraquezas e resistências defensivas
                  </h3>

                  {effectiveness.weaknesses.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Fraquezas</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {effectiveness.weaknesses.map((item) => {
                          const meta = POKEMON_TYPES[item.type];
                          return (
                            <span
                              key={item.type}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#10192d] pl-1 pr-2.5 py-0.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                            >
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.bgClass} ${meta.textClass}`}
                              >
                                {meta.labelPt}
                              </span>
                              <span className="font-mono text-red-600 dark:text-red-400">
                                {item.label}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(effectiveness.resistances.length > 0 ||
                    effectiveness.immunities.length > 0) && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Resistências e Imunidades</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {effectiveness.immunities.map((item) => {
                          const meta = POKEMON_TYPES[item.type];
                          return (
                            <span
                              key={item.type}
                              className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 pl-1 pr-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-200"
                            >
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.bgClass} ${meta.textClass}`}
                              >
                                {meta.labelPt}
                              </span>
                              <span className="font-mono">0× (Imune)</span>
                            </span>
                          );
                        })}
                        {effectiveness.resistances.map((item) => {
                          const meta = POKEMON_TYPES[item.type];
                          return (
                            <span
                              key={item.type}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#10192d] pl-1 pr-2.5 py-0.5 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                            >
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.bgClass} ${meta.textClass}`}
                              >
                                {meta.labelPt}
                              </span>
                              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                {item.label}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Características: Base Stats */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Atributos Base
                  </h3>
                  <span className="font-mono text-xs font-extrabold rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-slate-800 dark:text-slate-200">
                    Total: {pokemon.stats.total}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {STAT_META.map((stat) => {
                    const value = pokemon.stats[stat.key];
                    const widthPct = Math.min(100, (value / 255) * 100);
                    return (
                      <div
                        key={stat.key}
                        className="grid grid-cols-[106px_40px_1fr] items-center gap-3"
                      >
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {stat.label}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-right text-slate-900 dark:text-white">
                          {value}
                        </span>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: stat.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Evolution Chain */}
              {detail && detail.evolutionChain.length > 1 && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Linha Evolutiva
                  </h3>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1325]/60 p-4">
                    {detail.evolutionChain.map((stage, stageIdx) => (
                      <React.Fragment key={stageIdx}>
                        {stageIdx > 0 && (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <div className="flex flex-wrap gap-2">
                          {stage.map((node) => {
                            const targetEntry = baseByDex.get(node.dexNumber);
                            const isCurrent =
                              node.dexNumber === pokemon.dexNumber;
                            const nodeOwned = targetEntry
                              ? ownedIds.has(targetEntry.id)
                              : false;
                            return (
                              <button
                                key={node.dexNumber}
                                type="button"
                                onClick={() => {
                                  if (targetEntry) onSelectPokemon(targetEntry);
                                }}
                                className={`flex flex-col items-center rounded-2xl border p-2.5 min-w-[86px] transition-all cursor-pointer ${
                                  isCurrent
                                    ? "border-red-500 bg-red-500/8 dark:bg-red-500/15 ring-1 ring-red-500/30"
                                    : "border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#10192d] hover:border-blue-400/60 dark:hover:border-blue-500/60"
                                }`}
                              >
                                <div className="w-12 h-12">
                                  <PokemonImage
                                    src={node.image}
                                    dexNumber={node.dexNumber}
                                    alt={node.name}
                                  />
                                </div>
                                <span className="mt-1 text-[11px] font-bold text-slate-800 dark:text-slate-100 text-center">
                                  {node.name}
                                </span>
                                {node.trigger && (
                                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                    {node.trigger}
                                  </span>
                                )}
                                {nodeOwned && (
                                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <PokeballIcon
                                      filled
                                      className="w-2.5 h-2.5"
                                    />
                                    <span>Possuído</span>
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick CTA to jump to Golpes e movimentos */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab("moves")}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5 text-red-500" />
                  <span>Consultar golpes e movimentos por jogo</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <PokemonMovesSection
              pokemon={pokemon}
              baseSpeciesEntry={baseSpeciesEntry}
              onSelectPokemon={onSelectPokemon}
            />
          )}
        </div>
      </div>
    </div>
  );
}
