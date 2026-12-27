"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileJson,
  Upload,
  X,
} from "lucide-react";
import {
  downloadCollectionJson,
  validateCollectionImport,
  type ImportValidationResult,
} from "@/lib/collection-io";

interface ImportExportModalProps {
  open: boolean;
  ownedIds: Set<number>;
  validCatalogIds: Set<number>;
  onClose: () => void;
  onImport: (ids: number[], mode: "replace" | "merge") => void;
  onExportSuccess: () => void;
}

export function ImportExportModal({
  open,
  ownedIds,
  validCatalogIds,
  onClose,
  onImport,
  onExportSuccess,
}: ImportExportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawJson, setRawJson] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [validation, setValidation] = useState<ImportValidationResult | null>(
    null
  );
  const [mode, setMode] = useState<"replace" | "merge">("replace");

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAnalyze = (text: string, sourceFileName?: string) => {
    setRawJson(text);
    if (sourceFileName !== undefined) setFileName(sourceFileName);
    if (!text.trim()) {
      setValidation(null);
      return;
    }
    const result = validateCollectionImport(text, validCatalogIds);
    setValidation(result);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      handleAnalyze(content, file.name);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleExport = () => {
    downloadCollectionJson(ownedIds);
    onExportSuccess();
  };

  const handleConfirmImport = () => {
    if (!validation?.valid) return;
    onImport(validation.ownedIds, mode);
    setRawJson("");
    setFileName(null);
    setValidation(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[28px] border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0f182c] shadow-2xl overflow-hidden animate-modal-enter"
      >
        <div
          className="h-1.5 w-full bg-gradient-to-r from-red-600 via-rose-500 to-blue-600"
          aria-hidden="true"
        />
        <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600/10 border border-red-500/20 text-red-600 dark:text-red-400">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="backup-modal-title"
                className="font-display text-lg font-extrabold text-slate-900 dark:text-white"
              >
                Exportar &amp; Importar Coleção
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Faça backup do seu progresso em JSON ou restaure em outro dispositivo.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de backup"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Export Box */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Exportar coleção atual
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Você possui atualmente{" "}
              <strong className="font-mono text-slate-900 dark:text-white">
                {ownedIds.size.toLocaleString("pt-BR")}
              </strong>{" "}
              Pokémon marcados como possuídos.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Baixar JSON</span>
          </button>
        </div>

        {/* Import Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Importar backup JSON
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-red-500" />
              <span>Selecionar arquivo .json</span>
            </button>
          </div>

          {fileName && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Arquivo selecionado: <span className="font-mono font-semibold">{fileName}</span>
            </p>
          )}

          <textarea
            rows={5}
            value={rawJson}
            onChange={(e) => handleAnalyze(e.target.value)}
            placeholder='Ou cole aqui o conteúdo do arquivo JSON (ex: { "ownedIds": [1, 4, 7, 25] })'
            aria-label="Conteúdo JSON da coleção para importar"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/70 p-3 font-mono text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />

          {/* Validation Status */}
          {validation && (
            <div
              className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${
                validation.valid
                  ? "border-emerald-300/80 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200"
                  : "border-red-300/80 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30 text-red-800 dark:text-red-200"
              }`}
            >
              {validation.valid ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              )}
              <div className="space-y-1">
                {validation.valid ? (
                  <>
                    <p className="font-bold">
                      Backup validado: {validation.ownedIds.length.toLocaleString("pt-BR")}{" "}
                      Pokémon reconhecidos.
                    </p>
                    {validation.ignoredCount > 0 && (
                      <p className="opacity-85">
                        {validation.ignoredCount} item(ns) inválido(s) ou fora do catálogo foram ignorados com segurança.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-semibold">{validation.error}</p>
                )}
              </div>
            </div>
          )}

          {/* Import Mode Choice */}
          {validation?.valid && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setMode("replace")}
                className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  mode === "replace"
                    ? "border-red-500 bg-red-500/10 ring-1 ring-red-500/30"
                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Substituir coleção atual
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Restaura exatamente os itens do arquivo.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode("merge")}
                className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  mode === "merge"
                    ? "border-red-500 bg-red-500/10 ring-1 ring-red-500/30"
                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Mesclar com atual
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Mantém o que já possui e soma os novos.
                </div>
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!validation?.valid}
              onClick={handleConfirmImport}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Importar coleção
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
