"use client";

import React, { useMemo, useState } from "react";
import { PokeballIcon } from "./PokeballIcon";

interface PokemonImageProps {
  src: string;
  fallbackSrc?: string;
  dexNumber: number;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function PokemonImage({
  src,
  fallbackSrc,
  dexNumber,
  alt,
  className = "w-full h-full object-contain",
  priority = false,
}: PokemonImageProps) {
  const candidates = useMemo(() => {
    const urls = [src];
    if (fallbackSrc && fallbackSrc !== src) urls.push(fallbackSrc);
    const speciesOfficial = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexNumber}.png`;
    if (!urls.includes(speciesOfficial)) urls.push(speciesOfficial);
    return urls;
  }, [src, fallbackSrc, dexNumber]);

  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Reset attempt/loaded state cleanly when src changes
  const [prevSrc, setPrevSrc] = useState(src);
  if (prevSrc !== src) {
    setPrevSrc(src);
    setAttempt(0);
    setLoaded(false);
  }

  const currentUrl = candidates[attempt];

  if (!currentUrl) {
    return (
      <div
        className="flex flex-col items-center justify-center w-full h-full text-slate-300 dark:text-slate-600"
        aria-label={alt}
      >
        <PokeballIcon className="w-12 h-12 opacity-60" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {!loaded && (
        <div
          className="absolute inset-3 rounded-full bg-slate-200/70 dark:bg-slate-700/40 animate-pulse"
          aria-hidden="true"
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={currentUrl}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setAttempt((prev) => prev + 1);
        }}
        className={`${className} transition-opacity duration-300 select-none ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
