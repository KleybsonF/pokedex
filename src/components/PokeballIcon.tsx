"use client";

import React from "react";

interface PokeballIconProps {
  filled?: boolean;
  className?: string;
}

export function PokeballIcon({
  filled = false,
  className = "w-5 h-5",
}: PokeballIconProps) {
  if (filled) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M12 2C6.48 2 2 6.48 2 12h6.2a3.8 3.8 0 0 1 7.6 0H22c0-5.52-4.48-10-10-10Z"
          fill="currentColor"
        />
        <path
          d="M22 12h-6.2a3.8 3.8 0 0 1-7.6 0H2c0 5.52 4.48 10 10 10s10-4.48 10-10Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <circle
          cx="12"
          cy="12"
          r="9.25"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M2.75 12h5.45M15.8 12h5.45"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <circle
          cx="12"
          cy="12"
          r="3.2"
          fill="white"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <circle cx="12" cy="12" r="1.25" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9.25"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M2.75 12h5.75M15.5 12h5.75"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <circle
        cx="12"
        cy="12"
        r="3.1"
        stroke="currentColor"
        strokeWidth="1.65"
      />
    </svg>
  );
}

/**
 * Geometric Pokéball watermark silhouette used subtly behind artworks and Pokédex panels.
 */
export function PokeballWatermark({
  className = "w-32 h-32",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="60"
        cy="60"
        r="52"
        stroke="currentColor"
        strokeWidth="7"
      />
      <path
        d="M8 60H40M80 60H112"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle
        cx="60"
        cy="60"
        r="18"
        stroke="currentColor"
        strokeWidth="7"
      />
      <circle cx="60" cy="60" r="7" fill="currentColor" />
    </svg>
  );
}
