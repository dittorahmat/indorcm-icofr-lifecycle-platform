# ADR 0016: Dedicated `AI_OCR_MODEL` Configuration for BPM Diagram OCR

- **Status:** Accepted
- **Date:** 2026-12-29

## Context

BPM diagram OCR (`POST /api/bpm/ocr`) demands accurate spatial grounding (`0–1000` bounding boxes, swimlane membership, and arrow/connector topology). General chat and suggestion endpoints (`ai-docs/chat.ts`, `ai-suggest.ts`, `ai-docs/documents.ts`) do not need frontier-level vision accuracy and benefit from running on lighter, cheaper models such as `gemini-2.5-flash-lite`.

Previously, all endpoints shared `AI_CHAT_MODEL`. Upgrading `AI_CHAT_MODEL` solely to fix diagram OCR quality would raise cost and quota consumption across unrelated text features.

## Decision

Introduce an optional `AI_OCR_MODEL` binding on the Worker environment (`worker/app.ts`).

- `worker/routes/bpm.ts` resolves its model as `c.env.AI_OCR_MODEL || c.env.AI_CHAT_MODEL`.
- All other AI routes continue using `c.env.AI_CHAT_MODEL` unchanged.

## Trade-offs & Free-Tier Caveats

- **Accuracy vs. quota:** Operators on the Gemini Developer API free tier can point `AI_OCR_MODEL` at stronger vision-capable free-tier models (e.g., `gemini-2.5-flash`, `gemini-3.8-flash`, or `gemini-4-hydrogen`) while keeping chat on Flash-Lite to stay within RPM/TPM/RPD limits.
- **Data privacy (BUMN sensitivity):** Content sent via the Gemini API **free tier** may be reviewed by human annotators and used to improve Google products. Production deployments processing confidential BUMN ICOFR diagrams must use a paid/enterprise tier or an approved self-hosted `openai-compatible` endpoint.
- **Determinism first:** Model upgrades complement—but do not replace—deterministic layout fixes (such as proportional coordinate scaling for no-swimlane diagrams in `src/utils/ocr-layout.ts`).
