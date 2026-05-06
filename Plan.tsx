// Build plan for Nexus — AI-Native Address Book
// Reference this during implementation. Delete once Day 1 scaffold is complete.

export default function BuildPlan() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "0 auto", padding: "2rem", color: "#111" }}>
      <header style={{ borderBottom: "2px solid #111", paddingBottom: "1rem", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700, margin: 0 }}>Nexus — AI-Native Address Book</h1>
        <p style={{ color: "#555", marginTop: "0.5rem", fontSize: "0.9rem" }}>
          5-day prototype plan · Local-first · Web → Windows → iPhone
        </p>
      </header>

      <Section title="What We're Building">
        <ul>
          <li>Scrape Gmail to extract and enrich contacts from email history</li>
          <li>Import Apple contacts via vCard, deduplicate across sources</li>
          <li>Claude-powered enrichment: company, role, location from email signatures</li>
          <li>Natural language search: <em>"contacts in NYC above Director level in fintech"</em></li>
          <li>User-owned social graph with relationship strength from email frequency</li>
          <li>Local-first now; SaaS-ready architecture from day one</li>
        </ul>
      </Section>

      <Section title="Monorepo Structure">
        <CodeBlock>{`GenAI-Address-Book/
  apps/
    web/          # Next.js 15 (App Router)
    api/          # Python FastAPI
  .github/
    workflows/
      ci.yml
  Makefile
  .env.example
  .env            # gitignored`}</CodeBlock>
        <Note>No Turborepo or Nx — too much overhead for a 5-day prototype.</Note>
      </Section>

      <Section title="Tech Stack">
        <SubSection title="Frontend">
          <Table rows={[
            ["Next.js 15", "Web-first; Electron wrapper for Windows later"],
            ["Tailwind CSS v4 + shadcn/ui", "Minimalistic, accessible; code-gen not a dep"],
            ["SWR", "Data fetching + polling during sync"],
            ["react-force-graph-2d", "Canvas-based social graph visualization"],
          ]} />
        </SubSection>
        <SubSection title="Backend">
          <Table rows={[
            ["Python + FastAPI", "Async; owns the AI/ML ecosystem"],
            ["SQLModel + Alembic", "One class = SQLAlchemy table + Pydantic schema"],
            ["SQLite (WAL + FTS5)", "Zero setup; swap to Postgres via one-line DATABASE_URL change"],
            ["pydantic-settings", "Env var loading with type safety"],
          ]} />
        </SubSection>
        <SubSection title="AI Layer">
          <Table rows={[
            ["Claude API", "claude-haiku-4-5 for enrichment/dedup; claude-sonnet-4-6 for NL search"],
            ["Instructor", "Structured outputs from Claude via Pydantic — handles retries automatically"],
            ["SQLite FTS5", "Full-text search backbone; Claude translates NL → FTS5 query strings"],
          ]} />
        </SubSection>
        <SubSection title="Key Decisions">
          <Table rows={[
            ["FastAPI over Node.js", "Python AI ecosystem: Anthropic SDK, vobject, embeddings later"],
            ["SQLite over Postgres", "Zero setup; FTS5 built-in; one-line migration path to Postgres"],
            ["shadcn/ui", "Code-gen (not a dep); zero bundle overhead; minimalistic default"],
            ["Instructor over LangChain", "No abstraction overhead; Pydantic models = structured outputs with auto-retry"],
            ["No LlamaIndex Days 1–5", "Gmail API returns parsed headers; no doc indexer needed yet"],
          ]} />
        </SubSection>
      </Section>

      <Section title="Local Dev Stack">
        <p>No Docker in the hot path — Docker adds cold-start friction. Run processes directly for Days 1–5.</p>
        <Table headers={["Service", "Port", "Command"]} rows={[
          ["Next.js frontend", "3000", "next dev (Turbopack)"],
          ["FastAPI backend", "8000", "uvicorn nexus.main:app --reload"],
          ["SQLite DB", "file", "automatic"],
        ]} />
        <SubSection title="Makefile">
          <CodeBlock>{`make install   # uv sync + pnpm install
make dev       # runs both servers (make -j2 dev-api dev-web)
make lint      # ruff + mypy + eslint + tsc
make test      # pytest + pnpm test
make db-migrate
make db-reset`}</CodeBlock>
        </SubSection>
        <SubSection title="Frontend → Backend Proxy">
          <p>Next.js rewrites <code>/api/*</code> → <code>http://localhost:8000</code> in dev. Same code in prod via <code>NEXT_PUBLIC_API_URL</code> env var pointing to Railway. No CORS, no hardcoded ports.</p>
        </SubSection>
        <SubSection title=".env.example">
          <CodeBlock>{`ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/gmail/callback
DATABASE_URL=sqlite:///./nexus.db
SECRET_KEY=change-me-in-production
NEXT_PUBLIC_API_URL=http://localhost:8000`}</CodeBlock>
        </SubSection>
      </Section>

      <Section title="CI/CD">
        <SubSection title="GitHub Actions">
          <p>Two parallel jobs on push to <code>main</code> and PRs (~2–3 min per run, free tier = 2,000 min/month):</p>
          <ul>
            <li><strong>api</strong>: ruff lint → mypy type-check → pytest (mock Anthropic client)</li>
            <li><strong>web</strong>: eslint → tsc --noEmit → pnpm build</li>
          </ul>
        </SubSection>
        <SubSection title="Hosting">
          <Table headers={["Layer", "Platform", "Why"]} rows={[
            ["Frontend", "Vercel", "Zero-config Next.js; auto preview deploys per PR; free tier sufficient"],
            ["Backend", "Railway", "Auto-detects Python via pyproject.toml; nixpacks (no Dockerfile); $5/mo free credit"],
          ]} />
          <Note>Not Render — free tier sleeps after 15 min (30s cold start kills demos). Not Fly.io — requires Dockerfile + fly.toml.</Note>
        </SubSection>
      </Section>

      <Section title="Day-by-Day Build Plan">
        <Day
          number={1}
          title="Scaffold + CI Green"
          deliverable="make dev runs both servers, /health returns 200, CI badge green"
          tasks={[
            "Create monorepo structure: apps/api/, apps/web/",
            "apps/api: uv init + all deps (fastapi, uvicorn, sqlmodel, alembic, anthropic, instructor, google-auth-oauthlib, vobject, rapidfuzz, pydantic-settings)",
            "apps/api/nexus/: main.py (FastAPI + CORS), models/contact.py (SQLModel Contact), db.py (SQLite engine), routers/contacts.py (stub [])",
            "apps/web: pnpm create next-app@latest (TS + Tailwind + App Router), shadcn/ui init",
            "apps/web/app/contacts/page.tsx: fetch /api/contacts, render empty state",
            "Makefile, .env.example, .github/workflows/ci.yml",
            "Push to branch, verify CI passes",
          ]}
          warning="Evening of Day 1: add your Google account as a test user in GCP Console (OAuth consent screen → Test users). Without this, Day 2 is blocked."
        />

        <Day
          number={2}
          title="Gmail OAuth + Contact Extraction"
          deliverable="Connect Gmail → real contacts appear in UI"
          tasks={[
            "routers/gmail.py: GET /auth/gmail/start (OAuth redirect), GET /auth/gmail/callback (token exchange), POST /sync/gmail",
            "services/gmail.py: fetch last 500 messages (headers only), parse From/To/CC with email.headerregistry, upsert into Contact table with source='gmail'",
            "Add OAuthToken SQLModel table for stored credentials",
            "apps/web/app/import/page.tsx: 'Connect Gmail' button → OAuth flow → sync → redirect",
            "apps/web/app/contacts/page.tsx: real list with Name, Email, Source badge; SWR polling",
            "apps/web/components/contacts/ContactCard.tsx: initials avatar, name, email, source badge",
          ]}
        />

        <Day
          number={3}
          title="Claude Enrichment"
          deliverable='"Enrich All" populates company, role, location from email signatures'
          tasks={[
            "schema.py: ContactEnrichment Pydantic model (company, role, location, linkedin_url, confidence, enriched_at)",
            "services/claude.py: instructor.from_anthropic(), enrich_from_signature(), enrich_from_name_email(), asyncio.Semaphore(5) rate limiting",
            "Update Gmail sync: extract last 20 lines of email body (signature zone) per contact",
            "POST /contacts/{id}/enrich and POST /enrich/batch (BackgroundTasks)",
            "Add enrichment_status field: pending | running | done | failed",
            "Frontend: 'Enrich All' button, progress polling, /contacts/[id] detail page with confidence indicators",
            "tests/test_enrichment.py: mock Anthropic client, test Pydantic model from signature fixtures",
          ]}
          warning="Cost estimate: Claude Haiku ~$0.25/1M tokens → 500 contacts × 200-token prompts ≈ $0.025"
        />

        <Day
          number={4}
          title="Apple vCard Import + Deduplication"
          deliverable="Upload .vcf → contacts merge with Gmail, duplicates surfaced for review"
          tasks={[
            "routers/import_.py: POST /import/vcf — vobject.readComponents(), extract FN/EMAIL/TEL/ORG/TITLE/ADR, source='apple'",
            "Frontend: drag-and-drop .vcf upload, parse preview count before confirming",
            "services/dedup.py 3-step pipeline:",
            "  Step 1 — Exact match: normalized email (lowercase, Gmail dot-strip) → auto-merge",
            "  Step 2 — Fuzzy match: rapidfuzz name similarity > 0.85 + same domain → probable dup",
            "  Step 3 — Claude confirmation: only ambiguous cases (score 0.70–0.85) → {is_same, confidence, reasoning}",
            "Merge strategy: Gmail wins on email, Apple wins on phone, Claude enrichment wins on company/role",
            "Add canonical_id field to Contact; POST /dedup/run endpoint",
            "Frontend: 'X duplicates found' banner, /contacts/duplicates review page with Merge/Keep Both",
          ]}
        />

        <Day
          number={5}
          title="Natural Language Search + Graph Visualization"
          deliverable='Type "investors in NYC in fintech" → ranked results. Graph view shows network.'
          tasks={[
            "Alembic migration: FTS5 virtual table contacts_fts(name, email, company, role, location) with INSERT/UPDATE/DELETE triggers",
            "services/search.py: nl_to_fts(query) via Claude Sonnet → FTS5 query string; in-session translation cache",
            "GET /contacts/search?q=<nl_query> endpoint",
            "Frontend: search bar calls search endpoint with debounce",
            "Day 2 Gmail sync update: populate email_thread_participants join table (contact pairs in same thread)",
            "GET /graph/data: nodes (contacts) + edges (shared threads, weight = thread_count)",
            "apps/web/app/graph/page.tsx: react-force-graph-2d, node size ∝ email freq, color by company, click → contact sidebar",
          ]}
        />

        <Day
          number={6}
          title="Live Deployment (Optional)"
          deliverable="Shareable URL with live data"
          tasks={[
            "Vercel: connect GitHub repo, root = apps/web, set NEXT_PUBLIC_API_URL env var",
            "Railway: connect GitHub repo, root = apps/api, start command = uvicorn nexus.main:app --host 0.0.0.0 --port $PORT",
            "Railway: add Volume at /app/data, set DATABASE_URL=sqlite:////app/data/nexus.db",
            "Update Google OAuth redirect URI to Railway callback URL in GCP Console",
            "Smoke test full flow on live URLs",
          ]}
        />
      </Section>

      <Section title="Backend File Structure">
        <CodeBlock>{`apps/api/nexus/
  main.py             # FastAPI app factory, CORS, startup, routers
  config.py           # pydantic-settings
  db.py               # SQLite engine, AsyncSession dependency
  models/
    contact.py        # Contact, OAuthToken, EmailThreadParticipant
    schema.py         # Pydantic schemas + ContactEnrichment
  routers/
    contacts.py       # CRUD + search
    gmail.py          # OAuth + sync
    enrichment.py     # batch enrichment
    import_.py        # vCard upload
    graph.py          # graph data
  services/
    gmail.py          # Gmail API wrapper
    claude.py         # Instructor-wrapped Anthropic client
    dedup.py          # 3-step dedup pipeline
    search.py         # FTS5 + NL search
  tests/
    test_contacts.py
    test_dedup.py
    test_enrichment.py`}</CodeBlock>
      </Section>

      <Section title="Risk Register">
        <Table headers={["Risk", "Mitigation"]} rows={[
          ["Gmail OAuth — gmail.readonly requires test user setup", "Add Google account as test user in GCP Console (Testing mode) on Day 1 evening"],
          ["Anthropic rate limits on new keys (tier 1: ~50k tokens/min)", "asyncio.Semaphore(5) + 100ms sleep between batch items"],
          ["SQLite write contention during concurrent sync + enrichment", "Use AsyncSession from SQLModel from Day 1"],
          ["FTS5 triggers break on Alembic schema changes", "Document trigger recreation pattern in migration comments"],
        ]} />
      </Section>

      <Section title="Critical Path">
        <CodeBlock>{`Day 1: Scaffold → CI green
  └─ Day 2: Gmail OAuth → contacts in DB
        ├─ Day 3: Claude enrichment (needs contacts in DB)
        └─ Day 4: vCard import + dedup  (parallelizable with Day 3)
              └─ Day 5: NL search + graph  (needs enriched contacts + thread data)
                    └─ Day 6: Deploy  (ops only, no new features)`}</CodeBlock>
      </Section>
    </div>
  );
}

// ─── Layout Components ────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: "2.5rem" }}>
      <h2 style={{ fontSize: "1.2rem", fontWeight: 700, borderBottom: "1px solid #ddd", paddingBottom: "0.4rem", marginBottom: "1rem" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "#333", marginBottom: "0.5rem" }}>{title}</h3>
      {children}
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre style={{
      background: "#f5f5f5", border: "1px solid #e0e0e0", borderRadius: 6,
      padding: "1rem", fontSize: "0.8rem", overflowX: "auto", lineHeight: 1.6,
    }}>
      <code>{children}</code>
    </pre>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ background: "#fffbe6", border: "1px solid #ffe58f", borderRadius: 4, padding: "0.6rem 0.9rem", fontSize: "0.85rem", margin: "0.75rem 0" }}>
      {children}
    </p>
  );
}

function Table({ headers, rows }: { headers?: string[]; rows: string[][] }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem", marginBottom: "0.75rem" }}>
      {headers && (
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} style={{ textAlign: "left", padding: "6px 10px", background: "#f0f0f0", borderBottom: "1px solid #ddd", fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding: "6px 10px", verticalAlign: "top", fontWeight: j === 0 && !headers ? 600 : 400 }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Day({
  number, title, deliverable, tasks, warning,
}: {
  number: number;
  title: string;
  deliverable: string;
  tasks: string[];
  warning?: string;
}) {
  return (
    <div style={{ border: "1px solid #e0e0e0", borderRadius: 8, padding: "1.25rem", marginBottom: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.5rem" }}>
        <span style={{
          background: "#111", color: "#fff", borderRadius: 4, padding: "2px 8px",
          fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
        }}>
          Day {number}
        </span>
        <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>{title}</h3>
      </div>
      <p style={{ margin: "0 0 0.75rem", fontSize: "0.875rem", color: "#555", fontStyle: "italic" }}>
        Deliverable: {deliverable}
      </p>
      <ul style={{ margin: 0, paddingLeft: "1.25rem", fontSize: "0.875rem", lineHeight: 1.7 }}>
        {tasks.map((t, i) => <li key={i}>{t}</li>)}
      </ul>
      {warning && (
        <p style={{ background: "#fff3cd", border: "1px solid #ffc107", borderRadius: 4, padding: "0.5rem 0.75rem", fontSize: "0.82rem", marginTop: "0.75rem", marginBottom: 0 }}>
          <strong>Note:</strong> {warning}
        </p>
      )}
    </div>
  );
}
