"use client";

import { useState } from "react";
import { AlertTriangle, FileText, ZoomIn, ZoomOut } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { EvaluationPagePreview } from "@/types/ai-evaluation";

interface AiSheetViewerProps {
  pages: EvaluationPagePreview[];
  activePageNumber: number;
  onSelectPage: (pageNumber: number) => void;
  lowOcrThreshold: number;
}

export function AiSheetViewer({
  pages,
  activePageNumber,
  onSelectPage,
  lowOcrThreshold,
}: AiSheetViewerProps) {
  const [zoomed, setZoomed] = useState(false);
  const [viewMode, setViewMode] = useState<"sheet" | "ocr">("sheet");

  const activePage =
    pages.find((p) => p.pageNumber === activePageNumber) ?? pages[0];

  if (!activePage) {
    return (
      <Card className="p-6 text-center text-sm text-foreground-muted">
        No uploaded answer-sheet pages available.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle>Answer Sheet &amp; OCR Viewer</CardTitle>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant={viewMode === "sheet" ? "primary" : "outline"}
              size="sm"
              onClick={() => setViewMode("sheet")}
              className="h-7 px-2.5 text-xs"
            >
              Sheet
            </Button>
            <Button
              variant={viewMode === "ocr" ? "primary" : "outline"}
              size="sm"
              onClick={() => setViewMode("ocr")}
              className="h-7 px-2.5 text-xs"
            >
              Raw OCR
            </Button>
            {viewMode === "sheet" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomed((prev) => !prev)}
                aria-label={zoomed ? "Reset zoom" : "Zoom in"}
                className="h-7 w-7 px-0"
              >
                {zoomed ? (
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </Button>
            ) : null}
          </div>
        </div>

        {/* Page selector pills */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Uploaded answer sheet pages">
          {pages.map((page) => {
            const isSelected = page.pageNumber === activePage.pageNumber;
            const lowOcr = page.ocrConfidence < lowOcrThreshold || page.flaggedUnclear;
            return (
              <button
                key={page.pageNumber}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectPage(page.pageNumber)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-background text-foreground-secondary hover:bg-surface-muted"
                }`}
              >
                <span>Page {page.pageNumber}</span>
                {lowOcr ? (
                  <AlertTriangle
                    className="h-3 w-3 text-warning"
                    aria-label="Low OCR confidence"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-foreground-muted">
          <span className="truncate font-mono">{activePage.fileName}</span>
          <div className="flex items-center gap-2">
            <Badge
              variant={
                activePage.ocrConfidence < lowOcrThreshold
                  ? "warning"
                  : "success"
              }
            >
              OCR {activePage.ocrConfidence}%
            </Badge>
            {activePage.detectedQuestions.length > 0 ? (
              <Badge variant="neutral">
                Q{activePage.detectedQuestions.join(", Q")}
              </Badge>
            ) : null}
          </div>
        </div>

        {activePage.flaggedUnclear ||
        activePage.ocrConfidence < lowOcrThreshold ? (
          <div className="flex items-start gap-2 rounded-md border border-warning-border bg-warning-soft px-3 py-2 text-xs text-warning">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Flagged for teacher review</p>
              <p className="mt-0.5 text-foreground-secondary">
                {activePage.unclearReason ??
                  `OCR confidence (${activePage.ocrConfidence}%) is below the ${lowOcrThreshold}% threshold.`}
              </p>
            </div>
          </div>
        ) : null}

        {viewMode === "sheet" ? (
          <div className="overflow-auto rounded-md border border-border bg-surface-muted/50 p-3">
            <div
              className={`min-h-[340px] rounded border border-border bg-surface p-5 transition-transform origin-top-left ${
                zoomed ? "w-[125%]" : "w-full"
              }`}
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, transparent, transparent 27px, #e2e8f0 28px)",
              }}
            >
              <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                Scanned Answer Sheet Preview (Mock) &middot; Page{" "}
                {activePage.pageNumber}
              </p>
              <div className="space-y-4 font-serif text-[14px] leading-7 text-foreground-secondary">
                {activePage.previewLines.map((line, idx) => (
                  <p
                    key={idx}
                    className={
                      line.startsWith("[Flagged")
                        ? "inline-block rounded border border-warning-border bg-warning-soft px-2 py-0.5 font-sans text-xs font-medium text-warning"
                        : undefined
                    }
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-border bg-background p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
              Raw Extracted OCR Text — Page {activePage.pageNumber}
            </p>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-6 text-foreground-secondary">
              {activePage.rawOcrText}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
