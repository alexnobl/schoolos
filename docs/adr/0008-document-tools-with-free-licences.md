# ADR-0008: Document tools with free licences

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

We read textbooks and clean homework photos.

## Decision

We use pypdfium2, Docling, PaddleOCR and OpenCV, and WeasyPrint and openpyxl for exports. Exact licences of bundled models and fonts are checked before milestone 8.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| PyMuPDF | Fast and complete. | AGPL or a paid licence. |
| A cloud OCR service | Good quality. | Sends pages with children's names to one more company. |

## Consequences

**Good:** No licence cost.

**Cost and risk:** The vision image is large and is built separately.
