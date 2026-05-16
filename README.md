# AI Landing Builder

AI Landing Builder is an MVP that turns a short business description into a multi-section landing page draft. The app generates HTML blocks for hero, benefits, testimonials, CTA, and FAQ, lets the user edit every section, previews the result live, and exports a standalone HTML file.

## Features

- Business prompt input with loading and error states
- `POST /api/generate-landing` backend endpoint
- Landing section generation pipeline with sanitization + validation
- Mock provider that works without API keys
- Automatic fallback sections when AI output is unsafe or invalid
- Live preview powered by `iframe srcDoc` with `sandbox`
- Per-section HTML editor
- Full-page HTML export
- Shared contracts package for frontend/backend types and schemas
- Structured logging, rate limiting, retry logic, and centralized API errors
- Linting, formatting, unit tests, and Playwright smoke coverage

## How to run

1. Install dependencies:

```bash
npm install
```

2. Copy environment settings:

```bash
copy .env.example .env
```

3. Start the backend:

```bash
npm --workspace backend run dev
```

4. Start the frontend in a second terminal:

```bash
npm --workspace frontend run dev
```

5. Open the Vite URL, usually `http://localhost:5173`.

Useful scripts:

```bash
npm run build
npm run test
npm run lint
npm run format
npm run test:e2e
```

Default configuration:

```env
AI_PROVIDER=mock
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
PORT=3001
VITE_API_URL=http://localhost:3001
AI_PROVIDER_TIMEOUT_MS=15000
```

Provider behavior:

- `AI_PROVIDER=mock` always uses the built-in mock provider.
- `AI_PROVIDER=openai` falls back to mock mode if `OPENAI_API_KEY` is missing.
- `AI_PROVIDER=anthropic` falls back to mock mode if `ANTHROPIC_API_KEY` is missing.

## Architecture

```txt
frontend/
  src/
    app/
    components/
      PromptForm.tsx
      LandingPreview.tsx
      SectionEditor.tsx
      ExportButton.tsx
    api/
      landingApi.ts
    types/
      landing.ts
    utils/
      buildHtmlDocument.ts

backend/
  src/
    index.ts
    middleware/
      error.middleware.ts
    routes/
      landing.routes.ts
    schemas/
      landing.schema.ts
    services/
      aiLanding.service.ts
      htmlSanitizer.service.ts
      htmlValidation.service.ts
      fallbackLanding.service.ts
    prompts/
      landing.prompts.ts
    types/
      api.ts
    utils/
      app-error.ts
      logger.ts

packages/
  contracts/
    src/
      landing.ts
```

Frontend responsibilities:

- Collect the business description
- Call the generation API
- Render warnings and errors
- Let the user edit each HTML block
- Build a standalone HTML document for preview and export
- Re-validate edited HTML before preview and export
- Keep request lifecycle logic inside a dedicated hook

Backend responsibilities:

- Resolve the requested AI provider mode
- Generate landing structure and section HTML
- Sanitize and validate AI-generated HTML before returning it
- Replace failed sections with safe fallback blocks
- Normalize API errors into one JSON contract
- Apply rate limiting and structured logging

## Shared contracts

The project uses a workspace package in `packages/contracts` to keep shared Zod schemas and TypeScript types in one place. Both frontend and backend consume the same request/response contracts:

- `GenerateLandingRequestSchema`
- `LandingSectionSchema`
- `GenerateLandingResponseSchema`
- `AiStructureResponseSchema`

This avoids frontend/backend drift and makes AI parsing rules explicit.

## API

### `POST /api/generate-landing`

Request body:

```json
{
  "businessDescription": "Site for a coffee shop in Amsterdam"
}
```

Response body:

```json
{
  "sections": [
    {
      "id": "hero-1",
      "type": "hero",
      "title": "Hero",
      "html": "<section>...</section>"
    }
  ],
  "warnings": []
}
```

Error response:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": {
      "fieldErrors": {
        "businessDescription": ["Description is too short"]
      }
    }
  }
}
```

## Security considerations

AI-generated HTML should never be trusted by default. This project treats model output as untrusted input and applies multiple safety layers:

- backend sanitization using `sanitize-html`
- backend validation of the sanitized result
- frontend validation for user-edited HTML
- preview isolation via `iframe srcDoc` with `sandbox`
- export disabled when edited sections fail validation

The sanitizer uses an allowlist policy for structural tags and safe attributes. Dangerous tags such as `script`, `iframe`, `object`, `embed`, and `svg` are removed. Inline event handlers and `javascript:` URLs are also blocked.

## AI safety strategy

The app assumes AI providers can fail in multiple ways:

- unavailable provider
- malformed JSON for landing structure
- unsafe HTML
- empty or low-quality HTML
- transient 429 / 5xx provider failures

Because of that, the implementation includes:

- provider abstraction
- mock provider for zero-key local development
- per-request provider selection
- output sanitization
- output validation
- per-section fallback replacement
- full-landing fallback when structure generation fails

## Validation pipeline

The generation flow is:

1. Validate the incoming request with Zod.
2. Ask the provider for landing structure JSON.
3. Parse the structure with a shared Zod schema.
4. Generate HTML for each section.
5. Sanitize the HTML with `sanitize-html`.
6. Validate the sanitized HTML.
7. Replace invalid sections with fallback content.
8. Return a contract-validated response payload.

This pipeline exists because AI output can be syntactically valid text while still being unsafe or structurally unusable for rendering.

## Retry & fallback strategy

Retry is applied only to transient provider failures:

- network failures
- HTTP `429`
- HTTP `5xx`

The backend uses exponential backoff with `maxRetries = 2`. It does not retry malformed AI JSON or invalid HTML, because those are content-quality failures, not transport failures.

Fallback mode exists so the product continues to work when AI output or provider availability is poor. The backend returns safe mock sections, sets `isFallback`, and includes warnings for transparency.

## Architecture decisions

- `sanitize-html` is used instead of hand-written regex filtering because HTML sanitization is a security-sensitive problem with many edge cases.
- Zod is used for input and AI-structure validation because AI and external input need explicit runtime schemas, not just TypeScript types.
- Shared contracts live in a workspace package to keep frontend and backend aligned.
- The frontend keeps generation state inside `useLandingGeneration` so `App.tsx` stays a composition layer instead of a large orchestration component.
- A mock provider is intentionally preserved because good DX matters for reviewers and portfolio users who should be able to run the project without external keys.

## AI-assisted development workflow

This MVP was implemented with AI assistance to speed up project scaffolding, UI composition, and initial backend service wiring. AI was used to draft code structure, propose the landing-generation pipeline, and produce the first version of several reusable section templates.

The generated result was then reviewed manually for architecture quality, naming clarity, TypeScript strictness, and runtime behavior. Special attention was given to the boundary between generated HTML and the live preview because that is the highest-risk area in this product.

HTML sanitization and validation were added because AI-generated markup cannot be trusted by default. The backend sanitizes generated HTML, rejects empty content, requires a `<section>` root, blocks active content, limits payload size, and falls back safely when content remains invalid after sanitization. The frontend applies the same validation rules to user-edited HTML before preview and export.

Fallback mode exists so the product still works when an AI provider is unavailable, misconfigured, rate-limited, or returns malformed HTML. In those cases the backend returns safe mock sections, marks them with `isFallback`, and adds warnings so the UI stays usable instead of breaking.

## Future improvements

- Stronger parser-based HTML policy shared across backend and frontend
- Persisted projects and version history
- Background job queue for long-running AI generation
- More advanced observability dashboards for provider latency and fallback rate
- Rich text or block-based section editing instead of raw HTML textareas
- Template themes and brand controls
