"use client";

import React from "react";
import {
  ArrowDownUp,
  CircleDashed,
  Compass,
  Moon,
  Sun,
} from "lucide-react";
import { PokeballIcon } from "./PokeballIcon";
import type { ThemeMode } from "@/hooks/useTheme";
import type { CollectionFilter } from "@/types/pokemon";

interface HeaderProps {
  theme: ThemeMode;
  mounted: boolean;
  onToggleTheme: () => void;
  onOpenBackup: () => void;
  ownedCount: number;
  totalCount: number;
  totalMarkedEntries: number;
  dexShortName: string;
  activeCollectionFilter: CollectionFilter;
  onSelectCollectionFilter: (filter: CollectionFilter) => void;
}

const NAV_ITEMS: {
  id: CollectionFilter;
  label: string;
  shortLabel: string;
}[] = [
  { id: "all", label: "Explorar", shortLabel: "Explorar" },
  { id: "owned", label: "Minha Coleção", shortLabel: "Coleção" },
  { id: "missing", label: "Faltantes", shortLabel: "Faltam" },
];

export function Header({
  theme,
  mounted,
  onToggleTheme,
  onOpenBackup,
  ownedCount,
  totalCount,
  totalMarkedEntries,
  dexShortName,
  activeCollectionFilter,
  onSelectCollectionFilter,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#0b1325]/92 backdrop-blur-xl shadow-xs shadow-slate-900/5 dark:shadow-black/25">
      {/* Classic Pokédex Crimson-to-Sapphire Chassis Trim */}
      <div
        className="h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-blue-600"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Custom Pokédex Brand Emblem */}
          <button
            type="button"
            onClick={() => onSelectCollectionFilter("all")}
            className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
          >
            {/* Iconic Pokédex Sapphire Lens + Mini Status LEDs */}
            <div className="relative flex items-center gap-2 shrink-0">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-red-700 p-1.5 shadow-md shadow-red-600/25 group-hover:shadow-red-600/40 transition-shadow">
                <div className="h-6 w-6 rounded-full pokedex-lens transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div
                className="hidden sm:flex flex-col gap-1"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
                  POKÉDEX
                </h1>
                <span className="hidden xs:inline-flex items-center rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-400/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  {dexShortName}
                </span>
              </div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Collection Tracker
              </p>
            </div>
          </button>

          {/* Desktop Section Navigation */}
          <nav
            aria-label="Navegação principal da coleção"
            className="hidden md:flex items-center gap-1 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 p-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeCollectionFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCollectionFilter(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? item.id === "owned"
                        ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                        : item.id === "missing"
                          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                          : "bg-red-600 text-white shadow-sm shadow-red-600/25"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/70"
                  }`}
                >
                  {item.id === "all" && <Compass className="w-3.5 h-3.5" />}
                  {item.id === "owned" && (
                    <PokeballIcon filled className="w-3.5 h-3.5" />
                  )}
                  {item.id === "missing" && (
                    <CircleDashed className="w-3.5 h-3.5" />
                  )}
                  <span>{item.label}</span>
                  {item.id === "owned" && totalMarkedEntries > 0 && (
                    <span
                      className={`font-mono text-[10px] rounded-full px-1.5 py-0.5 leading-none ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {totalMarkedEntries}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            {totalCount > 0 && (
              <div
                className="hidden lg:flex items-center gap-2 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
                title={`Progresso atual na ${dexShortName}`}
              >
                <PokeballIcon
                  filled={ownedCount > 0}
                  className={`w-4 h-4 ${
                    ownedCount > 0
                      ? "text-red-500"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                />
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {ownedCount.toLocaleString("pt-BR")}
                </span>
                <span className="text-slate-400">/</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {totalCount.toLocaleString("pt-BR")}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenBackup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-red-400/70 hover:text-red-600 dark:hover:border-red-500/60 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <ArrowDownUp className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden sm:inline">Backup JSON</span>
              <span className="sm:hidden">JSON</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
              }
              title={theme === "dark" ? "Tema claro" : "Tema escuro"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400/70 dark:hover:border-blue-500/60 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {mounted ? (
                theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-blue-600" />
                )
              ) : (
                <span className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Section Navigation Strip */}
        <nav
          aria-label="Navegação rápida mobile"
          className="flex md:hidden items-center gap-1 pb-2.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeCollectionFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCollectionFilter(item.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-1.5 px-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? item.id === "owned"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : item.id === "missing"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-red-600 text-white shadow-xs"
                    : "bg-slate-100/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300"
                }`}
              >
                <span>{item.shortLabel}</span>
                {item.id === "owned" && totalMarkedEntries > 0 && (
                  <span className="font-mono text-[10px] opacity-85">
                    ({totalMarkedEntries})
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
