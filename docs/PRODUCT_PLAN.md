# Foundry Log product plan

## Product thesis

Machine shops lose critical maintenance knowledge when experienced people retire and paper binders remain unsearchable. Foundry Log turns source documents into a trustworthy, searchable history for each machine while keeping a person in control of every published fact.

## Ideal customer

A 10–100 person custom machine shop with mixed-age equipment, paper-heavy maintenance history, and no usable CMMS.

## Core users

- Maintenance manager: imports records, resolves review items, audits history.
- Machinist/operator: finds prior symptoms and fixes quickly; logs new work.
- Senior technician: validates ambiguous handwriting and preserves tribal knowledge.
- Owner/operations lead: sees recurring failures, downtime, and knowledge risk.
- Auditor: verifies provenance and revision history without editing.

## MVP loop

1. Choose a machine or request automatic matching.
2. Photograph or upload a binder page.
3. Prepare the page and extract candidate fields.
4. Review the source beside structured fields.
5. Resolve ambiguity as confirmed, corrected, illegible, or not present.
6. Publish the human-approved record to the machine timeline.
7. Retrieve it later by symptom, part, technician, action, machine, or raw transcription.

## Prototype scope

- Action-oriented dashboard
- Machine registry and machine memory timeline
- Deterministic search over fictional records
- Known-fixture scan and extraction flow
- Honest unknown-upload manual fallback
- Split-pane evidence review
- Confidence bands and critical-field rules
- Human publish gate
- Append-only decision trail
- Responsive desktop/mobile shell
- Demo persona switching, including read-only auditor

## Explicitly deferred

Inventory, preventive maintenance schedules, work orders, billing, IoT telemetry, predictive maintenance, ERP/CMMS integrations, AI chat, multi-site enterprise permissions, and real OCR infrastructure.

## Trust contract

- Unknown uploads never receive fabricated extraction.
- A known fixture is identified by content hash in a production implementation, never filename.
- Confidence never equals truth.
- Critical fields require a person regardless of model confidence.
- Every document-extracted fact points to a page region.
- Raw source and normalized value are both preserved.
- Published records require explicit human approval.
- Later edits create revisions; original evidence remains immutable.
- AI-derived patterns are evidence summaries, not maintenance procedures.

## Delivery phases

1. Product prototype: complete interaction loop with deterministic fixtures.
2. Pilot-ready MVP: authentication, tenant-scoped Postgres, private object storage, real extraction, durable jobs.
3. Shop-floor adoption: QR access, offline capture, work orders, reminders, bulk import.
4. Intelligence: similar-failure retrieval, downtime analytics, integrations, privacy-preserving benchmarks.

## Pilot success metrics

- First binder imported in under 10 minutes.
- Median flagged-field review under 30 seconds.
- At least 80% of searches surface useful history without opening a binder.
- One documented shortened diagnosis per pilot shop.
