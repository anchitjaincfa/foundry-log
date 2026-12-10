# Foundry Log

**Every machine remembers.**

Foundry Log is a polished product prototype for turning old machine-shop maintenance binders into structured, searchable repair histories.

## Trust model

- Unknown uploads never receive fabricated OCR output.
- Known demo fixtures use deterministic, clearly labeled extraction.
- Every extracted field links to a source page and normalized bounding box.
- A person must resolve every field before publishing.
- Critical fields require human review regardless of model confidence.
- The prototype logs review decisions; production revisions and immutable persistence are planned pilot infrastructure.

## Run

```bash
npm install
npm run dev
```

## Quality gates

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

The deployed prototype operates without external credentials. Production adapters for authentication, private object storage, database persistence, and multimodal extraction are deliberately kept behind future interfaces rather than represented as working infrastructure.

All shop, machine, technician, and maintenance data in this demo is fictional.
