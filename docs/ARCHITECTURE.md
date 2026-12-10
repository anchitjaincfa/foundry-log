# Architecture and trust model

## Current prototype

The deployed prototype is intentionally credential-free. Seed data and deterministic extraction keep the UI reliable and make the trust boundary inspectable.

- Next.js App Router with TypeScript strict mode
- React client-side prototype state
- Zod domain schemas
- Centralized confidence and publish rules
- Vitest boundary tests
- Vercel deployment from a private GitHub repository

## Domain chain

`SourceDocument → SourcePage → SourceRegion → ExtractedField → RepairRecord → Revision → AuditEvent`

Regions use normalized 0–1 coordinates so page highlights survive responsive rendering.

Field states:

- `machine-accepted`: high-confidence candidate; still needs a person before publish
- `needs-review`: ambiguity is likely
- `required`: no score or low score
- `human-verified`: confirmed/corrected by a person
- `illegible`: explicitly unreadable
- `not-present`: explicitly absent from the source

## Production adapters

A pilot implementation should add:

- Organization-aware authentication
- Postgres with organization-scoped repository queries and row-level policies
- Private object storage with signed URLs
- Content-hash duplicate detection
- Server-side MIME and magic-byte validation
- Durable page-processing workflow
- Provider-independent multimodal extractor returning strict structured output
- Append-only audit storage
- Rate limits and file-size/page-count limits
- Model-data policy that prohibits training on customer documents

The prototype does not include stubs that pretend these services already exist.
