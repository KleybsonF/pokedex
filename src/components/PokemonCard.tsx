"use client";

import React from "react";
import { Check } from "lucide-react";
import type { PokemonEntry } from "@/types/pokemon";
import {
  FORM_CATEGORY_META,
  POKEMON_TYPES,
  formatDexNumber,
  formatRegionalDexNumber,
} from "@/lib/constants";
import { PokeballIcon, PokeballWatermark } from "./PokeballIcon";
import { PokemonImage } from "./PokemonImage";

interface PokemonCardProps {
  pokemon: PokemonEntry;
  isOwned: boolean;
  isRecentlyToggled: boolean;
  regionalEntryNumber?: number;
  activeDexShortName?: string;
  onToggleOwned: (pokemon: PokemonEntry) => void;
  onSelect: (pokemon: PokemonEntry) => void;
  priorityImage?: boolean;
}

export const PokemonCard = React.memo(function PokemonCard({
  pokemon,
  isOwned,
  isRecentlyToggled,
  regionalEntryNumber,
  activeDexShortName,
  onToggleOwned,
  onSelect,
  priorityImage = false,
}: PokemonCardProps) {
  const primaryType = POKEMON_TYPES[pokemon.types[0]] ?? POKEMON_TYPES.normal;
  const secondaryType = pokemon.types[1]
    ? POKEMON_TYPES[pokemon.types[1]]
    : primaryType;
  const formMeta = FORM_CATEGORY_META[pokemon.formCategory];

  return (
    <article
      onClick={() => onSelect(pokemon)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(pokemon);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Ver ficha da Pokédex de ${pokemon.name}, ${
        isOwned ? "possuído" : "não possuído"
      }`}
      className={`group relative flex flex-col rounded-[22px] border overflow-hidden transition-all duration-250 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080e1c] ${
        isRecentlyToggled ? "animate-capture-pop" : ""
      } ${
        isOwned
          ? "border-emerald-500/60 dark:border-emerald-500/50 bg-white dark:bg-[#101c2e] shadow-md shadow-emerald-600/10 hover:shadow-lg hover:shadow-emerald-600/15 hover:-translate-y-1"
          : "border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#10192d] shadow-xs shadow-slate-900/5 dark:shadow-black/25 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-lg hover:shadow-slate-900/10 dark:hover:shadow-black/40 hover:-translate-y-1"
      }`}
    >
      {/* Top Specimen Stage (Subtle Type-Tinted Pokédex Backdrop) */}
      <div
        className="relative px-3 pt-3 pb-2 overflow-hidden"
        style={{
          background: `linear-gradient(155deg, ${primaryType.hex}24 0%, ${secondaryType.hex}10 58%, transparent 100%)`,
        }}
      >
        {/* Owned Emerald Top Accent Rail */}
        <div
          className={`absolute inset-x-0 top-0 h-1 transition-opacity duration-300 ${
            isOwned
              ? "opacity-100 bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400"
              : "opacity-0 group-hover:opacity-100"
          }`}
          style={
            !isOwned
              ? {
                  background: `linear-gradient(90deg, ${primaryType.hex}, ${secondaryType.hex})`,
                }
              : undefined
          }
          aria-hidden="true"
        />

        {/* Geometric Pokéball Watermark */}
        <PokeballWatermark className="pointer-events-none absolute -right-5 -bottom-6 w-28 h-28 text-slate-900/[0.045] dark:text-white/[0.05] transition-transform duration-500 ease-out group-hover:rotate-12 group-hover:scale-105" />

        {/* Header Strip: Dex Numbers + Capture Seal */}
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center flex-wrap gap-1">
              <span className="font-mono text-[11px] font-bold tracking-tight rounded-md bg-white/80 dark:bg-slate-950/65 backdrop-blur-xs px-1.5 py-0.5 text-slate-600 dark:text-slate-300 border border-slate-900/5 dark:border-white/10">
                {formatDexNumber(pokemon.dexNumber)}
              </span>
              {regionalEntryNumber !== undefined && activeDexShortName && (
                <span
                  title={`Número oficial na Pokédex de ${activeDexShortName}`}
                  className="font-mono text-[10px] font-bold rounded-md bg-blue-600/15 dark:bg-blue-500/25 text-blue-700 dark:text-blue-200 border border-blue-500/25 px-1.5 py-0.5 leading-none"
                >
                  {formatRegionalDexNumber(regionalEntryNumber)}
                </span>
              )}
            </div>
            {!pokemon.isDefault && pokemon.formLabel && (
              <span
                className={`inline-flex items-center self-start rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-none truncate max-w-full backdrop-blur-xs ${formMeta.badgeClass}`}
              >
                {pokemon.formLabel}
              </span>
            )}
          </div>

          {/* Instant Ownership Capture Seal */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleOwned(pokemon);
            }}
            aria-pressed={isOwned}
            aria-label={
              isOwned
                ? `Remover ${pokemon.name} da coleção`
                : `Marcar ${pokemon.name} como possuído`
            }
            title={
              isOwned
                ? "Registrado na coleção (clique para desmarcar)"
                : "Registrar na coleção"
            }
            className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
              isRecentlyToggled && isOwned ? "animate-capture-ring" : ""
            } ${
              isOwned
                ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/35 hover:bg-emerald-600"
                : "border border-slate-300/80 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xs text-slate-600 dark:text-slate-300 hover:border-red-500 hover:text-red-600 dark:hover:border-red-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
            }`}
          >
            <span className={isRecentlyToggled ? "animate-pokeball-spin" : ""}>
              {isOwned ? (
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              ) : (
                <PokeballIcon className="w-3.5 h-3.5" />
              )}
            </span>
            <span className="hidden sm:inline">
              {isOwned ? "Tenho" : "Marcar"}
            </span>
          </button>
        </div>

        {/* Hero Official Artwork Pedestal (Always 100% sharp & vivid) */}
        <div className="relative z-10 mx-auto mt-1 mb-0.5 w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
          {/* Subtle Ambient Glow */}
          <div
            className="absolute inset-4 rounded-full blur-2xl opacity-25 dark:opacity-35 transition-opacity duration-300 group-hover:opacity-45"
            style={{ backgroundColor: primaryType.hex }}
            aria-hidden="true"
          />
          {/* Subtle Ground Contact Shadow */}
          <div
            className="absolute bottom-1 w-20 h-3 rounded-full bg-slate-900/15 dark:bg-black/45 blur-sm transition-transform duration-300 group-hover:scale-90"
            aria-hidden="true"
          />
          <div className="relative z-10 w-full h-full p-0.5 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105">
            <PokemonImage
              src={pokemon.image}
              fallbackSrc={pokemon.fallbackImage}
              dexNumber={pokemon.dexNumber}
              alt={pokemon.name}
              className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
              priority={priorityImage}
            />
          </div>
        </div>
      </div>

      {/* Bottom Identification Plate */}
      <div className="relative flex flex-col flex-1 px-3 pb-3.5 pt-2 text-center bg-white dark:bg-[#10192d]">
        <h3 className="font-display text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2 min-h-[2.3rem] flex items-center justify-center tracking-tight">
          {pokemon.name}
        </h3>

        <div className="mt-2 flex items-center justify-center flex-wrap gap-1.5">
          {pokemon.types.map((typeSlug) => {
            const meta = POKEMON_TYPES[typeSlug];
            if (!meta) return null;
            return (
              <span
                key={typeSlug}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-xs ring-1 ring-inset ring-white/25 ${meta.bgClass} ${meta.textClass}`}
              >
                {meta.labelPt}
              </span>
            );
          })}
        </div>

        {/* Crisp Collection Status Footer */}
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
          {isOwned ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <PokeballIcon filled className="w-3 h-3" />
              <span>Registrado</span>
            </span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
              Abrir ficha
            </span>
          )}
        </div>
      </div>
    </article>
  );
});
