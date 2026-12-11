/* Empirical dataset from the Weird CRUD Lab experiment (Project Pulse: B01-B10 + C1-C7 across 6 weird paradigms + 2 mainstream controls) */

window.WEIRD_CRUD_DATA = {
  paradigms: [
    {
      id: "fastapi",
      rank: 1,
      num: "07",
      isControl: true,
      controlLabel: "Conventional",
      name: "FastAPI + React/TS",
      short: "FastAPI + React",
      lang: "Python + TypeScript SPA + PostgreSQL",
      color: "#0f766e",
      baselineMin: 9.7,
      evoMin: 14.2,
      baseLoops: 2,
      evoLoops: 8,
      tests: "24 pytest + tsc/Vite + 2 Playwright E2E",
      headCommit: "e4468a7",
      challenges: {
        C1: { min: 3.7, loops: 2, note: "Alembic 0002 migration + strict ISO YYYY-MM-DD validation across 17 files / 7 layers; 5 live pre-existing tasks survived with due_date = NULL." },
        C2: { min: 0.9, loops: 0, note: "55s, 0 loops, 10 files touched. Alembic 0003 widened PG CHECK in-place; shared TASK_STATUSES constants eliminated hardcoded React filter options." },
        C3: { min: 1.3, loops: 1, note: "POST /api/projects/{id}/duplicate atomic single-tx clone (0/1/12 tasks + injected mid-copy rollback proof); 7 files touched." },
        C4: { min: 1.3, loops: 1, note: "GET /api/dashboard SQL LEFT JOIN + GROUP BY; required manually wiring fetchDashboard() into all 7 React mutation handlers in App.tsx (11 files)." },
        C5: { min: 2.7, loops: 2, note: "22 files touched! Alembic 0004 added projects.owner + demo_sessions + HttpOnly cookie; cross-owner REST requests denied with 403/401." },
        C6: { min: 2.9, loops: 2, note: "19 files touched. Hit Alembic's default VARCHAR(32) rev-ID limit on first try (rolled back cleanly). Added version locks, idempotency_keys, sorted FOR UPDATE locks; verified with live multi-threaded uvicorn HTTP storms." },
        C7: { min: 1.6, loops: 0, note: "Skip link, aria-live alerts, Escape + focus restoration, 375px zero overflow + >=44px touch targets. Vite JS bundle: 77.0 KB gzip (+3.0 KB vs baseline)." }
      }
    },
    {
      id: "phoenix",
      rank: 2,
      num: "03",
      isControl: false,
      name: "Phoenix LiveView",
      short: "Phoenix",
      lang: "Elixir + PostgreSQL",
      color: "#c23b22",
      baselineMin: 13.2,
      evoMin: 15.5,
      baseLoops: 2,
      evoLoops: 2,
      tests: "59 ExUnit + LiveView + PG concurrency tests (0.4s)",
      headCommit: "3a2fb4a",
      challenges: {
        C1: { min: 3.9, loops: 0, note: "Native PostgreSQL DATE migration (null: true) + strict Gregorian validation. Dev DB rows survived migrate & PG restart with zero data loss." },
        C2: { min: 0.8, loops: 0, note: "47 seconds, 0 repair loops. Updated Ecto.Enum + in-place PG CHECK constraint; single-source Task.status_options/0 eliminated hardcoded UI lists." },
        C3: { min: 0.7, loops: 0, note: "43 seconds, 0 repair loops. Ecto.Multi transaction atomically cloned 0/1/many tasks and rolled back cleanly on injected mid-copy failures." },
        C4: { min: 1.1, loops: 0, note: "Single SQL LEFT OUTER JOIN + GROUP BY fed both sidebar and dashboard, syncing across tabs via Phoenix.PubSub." },
        C5: { min: 3.1, loops: 0, note: "Migrated projects.owner (default 'alice'), added DemoSession Plug + LiveView on_mount + per-owner PubSub topics; Project.changeset never casts :owner." },
        C6: { min: 3.3, loops: 1, note: "lock_version optimistic locking + unique partial client_request_id indexes + ordered SELECT FOR UPDATE locks verified under parallel Task.async storms." },
        C7: { min: 2.6, loops: 1, note: "Skip links, assertive ARIA alerts, Escape closing, and 45 lines of vanilla JS focus hook (+1.4 KB JS total, zero SPA framework)." }
      }
    },
    {
      id: "nextjs",
      rank: 3,
      num: "08",
      isControl: true,
      controlLabel: "Conventional",
      name: "Next.js + Drizzle",
      short: "Next.js + Drizzle",
      lang: "TypeScript App Router + Server Actions + PG",
      color: "#2c3447",
      baselineMin: 10.2,
      evoMin: 21.2,
      baseLoops: 0,
      evoLoops: 4,
      tests: "27 Vitest + tsc/next build + 14 Playwright E2E",
      headCommit: "139925d",
      challenges: {
        C1: { min: 4.5, loops: 1, note: "Drizzle SQL migration 0001 + Zod strict ISO date check across 15 files; 6 live tasks preserved with due_date = NULL across migrate & PG restart." },
        C2: { min: 1.5, loops: 0, note: "Extracted pure-TS src/lib/constants.ts (0 server imports) so Drizzle, Zod, and all client dropdowns share one source of truth (13 files, 0 loops)." },
        C3: { min: 2.7, loops: 1, note: "Atomic duplicateProjectAction inside db.transaction(...); proved rollback atomicity with a live PG BEFORE INSERT trigger leaving 0 partial rows (7 files)." },
        C4: { min: 1.4, loops: 1, note: "Zero-JS Server Component ProjectDashboard backed by SQL LEFT JOIN + GROUP BY, auto-refreshed via revalidatePath('/') on every mutation (8 files)." },
        C5: { min: 5.1, loops: 1, note: "Drizzle migration 0003 added projects.owner + SHA-256 hashed demo_sessions + HttpOnly cookie via Next.js cookies(); 19 files touched." },
        C6: { min: 3.6, loops: 0, note: "0 loops across 17 files! Added version optimistic locks, idempotency_keys, pg_advisory_xact_lock, and globally sorted FOR UPDATE locks verified under 12x Promise.all storms." },
        C7: { min: 2.4, loops: 0, note: "Skip link, Escape + focus restoration, ARIA alerts, 375px zero overflow + >=44px targets. .next/static grew only +2.1% (+12.7 KiB; 609 KB total JS chunks)." }
      }
    },
    {
      id: "prolog",
      rank: 4,
      num: "04",
      isControl: false,
      name: "SWI-Prolog + htmx",
      short: "SWI-Prolog",
      lang: "Prolog + HTML fragments",
      color: "#3b4699",
      baselineMin: 9.8,
      evoMin: 22.8,
      baseLoops: 5,
      evoLoops: 2,
      tests: "25 plunit + full live HTTP/restart/concurrency tests",
      headCommit: "656a8ad",
      challenges: {
        C1: { min: 9.7, loops: 0, note: "Additive persistent fact task_due_date_fact/2 preserved pre-C1 journals intact with zero migration script; Gregorian validator rejected 2026-02-30." },
        C2: { min: 1.1, loops: 1, note: "Added valid_status(blocked) + task_counts_as_done(done); UI options generated directly from Prolog facts. 1 loop to clear a plunit choicepoint warning." },
        C3: { min: 1.4, loops: 0, note: "Pre-validated under pulse_db mutex with catch/3 rollback on mid-copy failure. Honestly noted library(persistency) lacks crash-safe SIGKILL WAL rollback." },
        C4: { min: 1.4, loops: 0, note: "Pure declarative rules (project_dashboard_row/2) pushed live via htmx hx-swap-oob='true' on every mutation." },
        C5: { min: 4.1, loops: 1, note: "Additive project_owner_fact/2 + 24-byte crypto cookie sessions + declarative can_access_project/2 & can_move_task/3 predicates. 1 loop on Set-Cookie casing." },
        C6: { min: 3.6, loops: 0, note: "Bounded 32-bit ID parser, 1,000-entry mutex idempotency table, additive entity_version_fact/3 (409 Conflict). Verified with 15-way duplicate & 24-op overlap storms." },
        C7: { min: 1.6, loops: 0, note: "Skip link, OOB polite #status-announcer, 44px mobile touch targets, and 1.2 KB gzipped vanilla a11y.js (20.4 KB gzipped total assets incl. htmx 2.0.4)." }
      }
    },
    {
      id: "postgrest",
      rank: 5,
      num: "05",
      isControl: false,
      name: "Postgres + PostgREST + htmx",
      short: "PostgREST",
      lang: "SQL-only + htmx",
      color: "#1a5d8a",
      baselineMin: 13.0,
      evoMin: 27.8,
      baseLoops: 1,
      evoLoops: 3,
      tests: "Full SQL suite + 18/18 live HTTP/storm E2E checks",
      headCommit: "e79a0a1",
      challenges: {
        C1: { min: 3.6, loops: 0, note: "Idempotent ALTER TABLE added native PG date column; pre-C1 rows survived in-place; SQL parse_iso_date rejected calendar-invalid strings." },
        C2: { min: 1.0, loops: 0, note: "Migrated CHECK constraint in-place and rendered UI <option> tags from a single SQL helper function; blocked excluded from done." },
        C3: { min: 1.2, loops: 0, note: "Single-transaction private.duplicate_project_tx RPC; proved rollback atomicity with a BEFORE INSERT abort trigger leaving 0 partial rows." },
        C4: { min: 1.2, loops: 0, note: "private.project_dashboard SQL view rendered via htmx hx-swap-oob='outerHTML' inside every mutating SQL RPC." },
        C5: { min: 2.9, loops: 0, note: "Active 2.9m (plus ~4m interrupted draft). private.demo_sessions + opaque HttpOnly cookie set via PostgREST response.headers; all 16 RPCs enforce ownership." },
        C6: { min: 15.0, loops: 3, note: "private.idempotency_keys PK + optimistic version locks (409) + ordered FOR UPDATE locks. Verified via 10x dup curl storm & 18x overlapping move/delete storm." },
        C7: { min: 2.9, loops: 0, note: "Skip link, aria-live alerts, keyboard shortcuts (n/p///Esc/?), 44px touch targets. Total /rpc/index payload: 25.0 KB gzipped including 50.9 KB vendored htmx." }
      }
    },
    {
      id: "gleam",
      rank: 6,
      num: "06",
      isControl: false,
      name: "Gleam DSL Generator",
      short: "Gleam DSL",
      lang: "Gleam + Custom DSL + SQLite",
      color: "#8b2c68",
      baselineMin: 15.1,
      evoMin: 28.1,
      baseLoops: 0,
      evoLoops: 7,
      tests: "41 gleeunit + HTTP + migration + codegen tests (0.3s)",
      headCommit: "61934bf",
      challenges: {
        C1: { min: 8.2, loops: 2, note: "Added optional date syntax to app.pulse + codegen + ALTER TABLE migration. Tests caught SQLite 3-valued CHECK(NULL) trap on '2026-13-01'." },
        C2: { min: 1.2, loops: 0, note: "1-line edit in app.pulse regenerated SQL/domain/repo with ZERO changes to generated views. Built transactional SQLite table-rebuild migration for CHECK." },
        C3: { min: 1.1, loops: 1, note: "Atomic BEGIN IMMEDIATE duplication in src/app/operations.gleam; verified rollback via both hook injection and SQLite BEFORE INSERT trigger." },
        C4: { min: 1.4, loops: 0, note: "Single LEFT JOIN/GROUP BY aggregate eliminated N+1 sidebar queries and drove workspace + /dashboard with 0% empty-project handling." },
        C5: { min: 4.3, loops: 1, note: "Added server_managed modifier to DSL so owner: enum(alice, bob) never appears in generated client forms. Caught & fixed index-before-ALTER migration order bug." },
        C6: { min: 8.0, loops: 2, note: "~8.0m active (39.1m raw incl. 31m bash test-harness hang). Added version to DSL, 64-bit ID guard, SQLite idempotency_keys; tested under parallel Mist curl storms." },
        C7: { min: 3.9, loops: 1, note: "Generated aria-invalid + aria-describedby + role='alert' directly in views.gleam plus ~1.3 KB progressive vanilla JS (works 100% with JS disabled)." }
      }
    },
    {
      id: "lamdera",
      rank: 7,
      num: "01",
      isControl: false,
      name: "Lamdera / Elm",
      short: "Lamdera / Elm",
      lang: "Elm full-stack (Codex base, agy C1–C7)",
      color: "#1b6e53",
      baselineMin: 29.0,
      evoMin: 16.5,
      baseLoops: 9,
      evoLoops: 4,
      tests: "78 Elm domain tests + 15 Playwright browser groups",
      headCommit: "321d877",
      challenges: {
        C1: { min: 4.0, loops: 0, note: "Added Task.due_date : Maybe String, pure Gregorian calendar validation, elm/time local filtering, and compiled Evergreen-style Migrations.migrateV1ToV2." },
        C2: { min: 0.9, loops: 0, note: "54 seconds, 0 repair loops. Appended Blocked to Status (preserving Wire3 tags 0,1,2); Elm compiler pointed to every pattern match to update." },
        C3: { min: 1.5, loops: 1, note: "Pure atomic duplicateProject over BackendModel Dicts with zero DB rollback ceremony. 1 loop for Elm 0.19 max 3-tuple limit in tests." },
        C4: { min: 0.9, loops: 0, note: "52 seconds, 0 repair loops. Pure derived Domain.dashboard function automatically updated on every Elm state transition." },
        C5: { min: 2.2, loops: 0, note: "Added Owner = Alice | Bob, backend sessions Dict, and scoped OwnerSnapshot so cross-owner records never even cross the wire." },
        C6: { min: 4.4, loops: 2, note: "Op-scoped RequestKey sliding window + Task.version conflict checks + Time.now clientNonce. Tests caught two real bugs (key collision & reload nonce)." },
        C7: { min: 2.6, loops: 1, note: "Skip link, ArrowUp/ArrowDown project nav, Escape dismiss, Browser.Dom.focus, aria-live regions, 320px/375px zero-overflow — 0 JS ports, +14.7% live payload." }
      }
    },
    {
      id: "electric",
      rank: 8,
      num: "02",
      isControl: false,
      name: "Electric Clojure v3",
      short: "Electric v3",
      lang: "Clojure / ClojureScript + SQLite",
      color: "#b56812",
      baselineMin: 25.9,
      evoMin: 41.8,
      baseLoops: 3,
      evoLoops: 8,
      tests: "19 unit tests (401 assertions) + full Playwright E2E",
      headCommit: "8a3eca3",
      challenges: {
        C1: { min: 6.2, loops: 1, note: "In-place ALTER TABLE tasks ADD COLUMN due_date + Gregorian validation. 1 loop adding Playwright waitForSelector for cross-tier RTT." },
        C2: { min: 3.1, loops: 0, note: "Transactional SQLite table rebuild preserving all IDs & due dates; all UI dropdowns derived from domain/valid-statuses." },
        C3: { min: 2.8, loops: 0, note: "Single-tx duplicate-project! with 80-char truncation and SQLite BEFORE INSERT trigger rollback proof across 0, 1, and 12 tasks." },
        C4: { min: 4.1, loops: 1, note: "SQL aggregate reactively keyed on server atom !db-version, auto-pushing live dashboard updates to every open browser tab." },
        C5: { min: 8.9, loops: 2, note: "Server-only (e/declare session-token) bound from HttpOnly cookie; browser never sees token or passes owner. 2 loops (paren fix + CLJS earmuff warning)." },
        C6: { min: 8.6, loops: 2, note: "SQLite idempotency_keys + optimistic version checks + 16-thread storm test. Caught Electric lifecycle gotcha: unmounting a dialog canceled its in-flight handler." },
        C7: { min: 8.1, loops: 2, note: "Keyboard nav, focus recovery, alertdialog, polite/assertive live regions, 375px layout. Raw JS bundle grew +16.5% (1.05 MB -> 1.22 MB; 230 KB gzipped)." }
      }
    }
  ],

  challenges: [
    { id: "C1", title: "Optional due_date", short: "Schema Evolution", desc: "Add ISO YYYY-MM-DD due dates with local-date overdue/upcoming filters while keeping existing records intact." },
    { id: "C2", title: "Blocked status", short: "Enum & Invariant", desc: "Add status 'blocked' to every form & filter while ensuring blocked tasks never count as done." },
    { id: "C3", title: "Duplicate project", short: "Atomic Multi-Write", desc: "Clone a project and 0/1/many tasks with new IDs atomically — zero partial clones on failure." },
    { id: "C4", title: "Project dashboard", short: "Derived Query", desc: "Show live total, done, blocked, and % complete (0% if empty) per project across every mutation." },
    { id: "C5", title: "Demo auth boundary", short: "Authorization", desc: "Isolate alice & bob with server-enforced ownership; crafted requests must never cross owners." },
    { id: "C6", title: "Concurrency storms", short: "Hardening", desc: "Survive rapid duplicate submits, malformed/huge IDs, and overlapping moves/deletes." },
    { id: "C7", title: "A11y & efficiency", short: "Polish & Footprint", desc: "Keyboard nav, ARIA alerts, focus management, mobile layout — without adding an SPA framework." }
  ],

  comparisons: {
    C2: {
      title: "Challenge C2 — Adding a New Task Status ('blocked')",
      subtitle: "How does a 1-word domain change ripple across database constraints, backend validators, and UI dropdowns?",
      items: {
        fastapi: {
          metric: "0.9 min · 0 loops · 10 files",
          summary: "Requires hand-synchronizing TWO languages: Python StrEnum + Alembic PG CHECK + SQLAlchemy on the backend, plus a mirrored TypeScript union & label record on the frontend.",
          file: "backend/schemas.py + frontend/src/types/index.ts",
          code: `# Python (backend/schemas.py)
class TaskStatus(StrEnum):
    todo = "todo"
    doing = "doing"
    blocked = "blocked"
    done = "done"

// Mirrored TypeScript (frontend/src/types/index.ts)
export type TaskStatus = "todo" | "doing" | "blocked" | "done";
export const TASK_STATUSES = ["todo", "doing", "blocked", "done"] as const;`
        },
        nextjs: {
          metric: "1.5 min · 0 loops · 13 files",
          summary: "Single TypeScript constant (src/lib/constants.ts) imported by Drizzle schema, Zod validator, and React dropdowns — plus Drizzle SQL migration 0002 to widen PG CHECK.",
          file: "src/db/schema.ts (imports src/lib/constants.ts)",
          code: `import { TASK_STATUSES } from "../lib/constants";

export const tasks = pgTable("tasks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  status: text("status", { enum: TASK_STATUSES })
    .notNull().default("todo"),
});`
        },
        phoenix: {
          metric: "0.8 min · 0 loops",
          summary: "Add :blocked to one @statuses module attribute, run one Ecto migration to widen the Postgres CHECK constraint, and every LiveView dropdown updates automatically from Task.status_options/0.",
          file: "lib/project_pulse/tracker/task.ex",
          code: `@statuses [:todo, :doing, :blocked, :done]

schema "tasks" do
  field :status, Ecto.Enum, values: @statuses, default: :todo
end

def status_options do
  [{"To Do", :todo}, {"Doing", :doing},
   {"Blocked", :blocked}, {"Done", :done}]
end`
        },
        gleam: {
          metric: "1.2 min · 0 loops · 0 view edits",
          summary: "Edit literally ONE word in app.pulse and run the code generator. SQLite schema, Gleam sum type, parsers, repository, and Lustre UI dropdowns regenerate in lockstep.",
          file: "app.pulse",
          code: `entity Task {
  project: ref(Project) on_delete cascade
  title: text(1..120) required
  status: enum(todo, doing, blocked, done) default todo
  priority: enum(low, medium, high) default medium
  due_date: optional date
  version: int default 1 server_managed
}`
        },
        lamdera: {
          metric: "0.9 min · 0 loops",
          summary: "Append Blocked to the Elm Status union type (keeping existing wire tags 0, 1, 2 intact). The compiler immediately lists every exhaustive case expression that needs a Blocked branch.",
          file: "src/Types.elm",
          code: `type Status
    = Todo
    | Doing
    | Done
    | Blocked

-- Exhaustive compiler check guarantees
-- no switch/filter/badge can forget Blocked.`
        },
        prolog: {
          metric: "1.1 min · 1 loop",
          summary: "Add one Prolog fact: valid_status(blocked). Because UI <option> tags query findall(S, valid_status(S), List), forms and validation rules update from the same single fact.",
          file: "src/rules.pl",
          code: `valid_status(todo).
valid_status(doing).
valid_status(blocked).
valid_status(done).

task_counts_as_done(done).  % blocked excluded cleanly`
        },
        postgrest: {
          metric: "1.0 min · 0 loops",
          summary: "Alter the PostgreSQL CHECK constraint in-place and add 'blocked' to the SQL helper that emits HTML <option> elements. No application server to redeploy.",
          file: "sql/005_c2_blocked_status.sql",
          code: `ALTER TABLE private.tasks
  DROP CONSTRAINT IF EXISTS tasks_status_check,
  ADD CONSTRAINT tasks_status_check
    CHECK (status IN ('todo','doing','blocked','done'));`
        },
        electric: {
          metric: "3.1 min · 0 loops",
          summary: "Update domain/valid-statuses (shared by Clojure server + ClojureScript UI) and run a transactional SQLite table rebuild to widen the CHECK constraint without losing rows.",
          file: "src/project_pulse/domain.cljc",
          code: `(def valid-statuses ["todo" "doing" "blocked" "done"])

;; Shared .cljc vector drives both server validation
;; AND client (e/for-by identity [st domain/valid-statuses] ...)`
        }
      }
    },
    C4: {
      title: "Challenge C4 — Derived Project Dashboard",
      subtitle: "Computing total, done, blocked, and percent complete per project — and keeping it fresh after moves and deletes.",
      items: {
        fastapi: {
          metric: "1.3 min · 1 loop · 11 files",
          summary: "Classic split-stack cache tax: FastAPI serves GET /api/dashboard, and the React client must manually remember to call fetchDashboard() inside all 7 mutation handlers in App.tsx.",
          file: "frontend/src/App.tsx",
          code: `const fetchDashboard = useCallback(async () => {
  const summary = await getDashboard();
  setDashboard(summary);
  return summary;
}, []);

// Must manually coordinate parallel refetches after mutations:
await Promise.all([fetchProjects(selectedId), fetchDashboard()]);`
        },
        nextjs: {
          metric: "1.4 min · 1 loop · 8 files",
          summary: "Zero client JS needed for the dashboard! A Server Component queries Drizzle directly, and revalidatePath('/') in Server Actions keeps it automatically synced.",
          file: "src/app/actions.ts",
          code: `// Every mutating Server Action triggers a fresh Server Component render:
revalidatePath("/");
return { ok: true, data: updated };`
        },
        phoenix: {
          metric: "1.1 min · 0 loops",
          summary: "One SQL LEFT OUTER JOIN + GROUP BY query feeds both sidebar and dashboard, and Phoenix.PubSub broadcasts every mutation to all open browser tabs.",
          file: "lib/project_pulse/tracker.ex",
          code: `from p in Project,
  where: p.owner == ^owner,
  left_join: t in assoc(p, :tasks),
  group_by: p.id,
  select: %{
    id: p.id, total: count(t.id),
    done: filter(count(t.id), t.status == :done),
    blocked: filter(count(t.id), t.status == :blocked)
  }`
        },
        postgrest: {
          metric: "1.2 min · 0 loops",
          summary: "A pure PostgreSQL VIEW computes the dashboard declaratively; every mutating SQL RPC appends an htmx hx-swap-oob='outerHTML' fragment in the same transaction.",
          file: "sql/007_c4_dashboard.sql",
          code: `CREATE OR REPLACE VIEW private.project_dashboard AS
SELECT p.id, p.name,
  count(t.id)::int AS total_tasks,
  count(t.id) FILTER (WHERE t.status = 'done')::int AS done_tasks,
  count(t.id) FILTER (WHERE t.status = 'blocked')::int AS blocked_tasks,
  CASE WHEN count(t.id) > 0
    THEN round((count(t.id) FILTER (WHERE t.status = 'done')::numeric
               / count(t.id)::numeric) * 100)::int
    ELSE 0 END AS percent_complete
FROM private.projects p
LEFT JOIN private.tasks t ON t.project_id = p.id
GROUP BY p.id, p.name ORDER BY p.id ASC;`
        },
        prolog: {
          metric: "1.4 min · 0 loops",
          summary: "Dashboard rows are pure declarative Prolog relations over project_fact/3 and task_fact/5, pushed to the browser via htmx out-of-band swaps.",
          file: "src/rules.pl",
          code: `project_dashboard_row(ProjectId,
    dashboard_row(ProjectId, Name, Total, Done, Blocked, Pct)) :-
    project_fact(ProjectId, Name, _),
    project_progress(ProjectId, Done, Total),
    project_blocked_count(ProjectId, Blocked),
    percent_complete(Done, Total, Pct).`
        },
        lamdera: {
          metric: "0.9 min · 0 loops",
          summary: "No database query at all — a pure Elm function folds over the in-memory OwnerSnapshot Dict on every update. Zero cache invalidation is possible.",
          file: "src/Domain.elm",
          code: `dashboard : OwnerSnapshot -> List DashboardRow
dashboard snap =
    snap.projects |> Dict.values |> List.map (rowFor snap.tasks)

-- 0% when total == 0; recomputed automatically on every Msg.`
        },
        electric: {
          metric: "4.1 min · 1 loop",
          summary: "Electric watches the server-side !db-version atom and reactively streams updated SQL aggregates across the WebSocket whenever any tab mutates data.",
          file: "src/project_pulse/app.cljc",
          code: `(let [ver (e/server (e/watch store/!db-version))
      rows (e/server (let [tok session-token]
                       (e/Offload #(store/query-dashboard! tok ver))))]
  (e/client (ProjectDashboard !ui rows selected-id)))`
        },
        gleam: {
          metric: "1.4 min · 0 loops",
          summary: "A single typed SQLite LEFT JOIN/GROUP BY query in src/app/dashboard.gleam replaced per-project count queries and rendered server-side Lustre HTML.",
          file: "src/app/dashboard.gleam",
          code: `pub type DashboardRow {
  DashboardRow(
    project_id: Int, name: String,
    total: Int, done: Int, blocked: Int, percent: Int,
  )
}`
        }
      }
    },
    C5: {
      title: "Challenge C5 — Server-Authoritative Authorization (alice vs bob)",
      subtitle: "Preventing a crafted client request from reading, editing, moving, or deleting another owner's records.",
      items: {
        fastapi: {
          metric: "2.7 min · 2 loops · 22 files",
          summary: "FastAPI dependency resolves HttpOnly session cookie against PostgreSQL demo_sessions and rejects cross-owner REST calls with 403/401 — touching 22 files across Python + React.",
          file: "backend/schemas.py + backend/routers/",
          code: `class SessionSelect(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: DemoUser

# Every /api/projects & /api/tasks handler depends on
# require_demo_user(cookie) and scopes SQL WHERE owner = user.`
        },
        nextjs: {
          metric: "5.1 min · 1 loop · 19 files",
          summary: "Server Actions verify SHA-256 hashed opaque HttpOnly cookies via Next.js cookies() against PostgreSQL demo_sessions before every mutation — never trusting client owner args.",
          file: "src/app/actions.ts",
          code: `async function requireDemoAccount(): Promise<
  { ok: true; account: DemoAccount } | { ok: false; error: string }
> {
  const account = await getActiveDemoAccount(getDb());
  if (!account) return { ok: false, error: UNAUTHENTICATED_ERROR };
  return { ok: true, account };
}`
        },
        prolog: {
          metric: "4.1 min · 1 loop",
          summary: "Authorization becomes three readable logical axioms — and moving a task requires owning BOTH the source task's project and the target project.",
          file: "src/rules.pl",
          code: `can_access_task(User, TaskId) :-
    valid_demo_user(User),
    task_fact(TaskId, ProjectId, _, _, _),
    can_access_project(User, ProjectId).

can_move_task(User, TaskId, TargetProjectId) :-
    can_access_task(User, TaskId),
    can_access_project(User, TargetProjectId).`
        },
        electric: {
          metric: "8.9 min · 2 loops",
          summary: "Even though client and server code live in one file, (e/declare session-token) stays strictly server-side from the HttpOnly cookie — the browser never sees or sends an owner.",
          file: "src/project_pulse/app.cljc",
          code: `;; Server-only reactive dynamic binding. Never sent to browser.
(e/declare session-token)

(let [res (e/server
            (let [tok session-token]
              (e/Offload #(store/update-task-for-session! tok tid payload))))]
  (e/client (finish-update-task! t !ui tid res)))`
        },
        phoenix: {
          metric: "3.1 min · 0 loops",
          summary: "Session Plug + LiveView on_mount bind current_owner on the server socket; Project.changeset never casts :owner; PubSub topics split per owner.",
          file: "lib/project_pulse/tracker.ex",
          code: `def duplicate_project_for_owner(owner, project_id, opts \\\\ []) do
  if DemoAccounts.valid?(owner) do
    do_duplicate_project(project_id, owner, opts)
  else
    {:error, :forbidden}
  end
end`
        },
        lamdera: {
          metric: "2.2 min · 0 loops",
          summary: "Backend maps each Lamdera SessionId to an Owner and sends an OwnerSnapshot filtered to that owner — Bob's browser never receives Alice's records over the wire.",
          file: "src/Types.elm",
          code: `type alias BackendModel =
    { projects : Dict Int Project
    , tasks : Dict Int Task
    , sessions : Dict SessionId Owner
    , seenRequests : Dict SessionId (List String)
    }`
        },
        postgrest: {
          metric: "2.9 min · 0 loops",
          summary: "PostgREST passes incoming Cookie headers into PostgreSQL via current_setting('request.headers', true). Every RPC resolves the opaque session in private.demo_sessions.",
          file: "sql/008_c5_auth_boundary.sql",
          code: `-- Server-side session lookup inside PostgreSQL:
-- 1. Extract HttpOnly cookie from request.headers
-- 2. Resolve owner in private.demo_sessions
-- 3. Filter & guard every SELECT/UPDATE/DELETE by owner`
        },
        gleam: {
          metric: "4.3 min · 1 loop",
          summary: "Added a server_managed keyword to the DSL itself! owner: enum(alice, bob) default alice server_managed generates DB columns & ownership checks while hiding the field from client forms.",
          file: "app.pulse",
          code: `entity Project {
  owner: enum(alice, bob) default alice server_managed
  name: text(1..80) required
  description: text(0..280) default ""
  version: int default 1 server_managed
}`
        }
      }
    },
    C1: {
      title: "Challenge C1 — Schema Evolution Without Wiping User Data",
      subtitle: "Adding optional due_date to tasks when an existing database already holds live user projects.",
      items: {
        fastapi: {
          metric: "3.7 min · 2 loops · 17 files",
          summary: "Alembic 0002 adds nullable PG date column, then ripples manually across SQLAlchemy model, Pydantic schemas, FastAPI query params, TS types, API client, and 4 React components.",
          file: "alembic/versions/0002_add_task_due_date.py",
          code: `def upgrade() -> None:
    op.add_column("tasks", sa.Column("due_date", sa.Date(), nullable=True))
    op.create_index("ix_tasks_due_date", "tasks", ["due_date"])`
        },
        nextjs: {
          metric: "4.5 min · 1 loop · 15 files",
          summary: "Drizzle SQL migration 0001 adds nullable PG date column; shared TS types propagate from Drizzle schema into Server Components and client forms (15 files).",
          file: "drizzle/0001_add_task_due_date.sql",
          code: `ALTER TABLE "tasks" ADD COLUMN "due_date" date;
CREATE INDEX "tasks_due_date_idx" ON "tasks" USING btree ("due_date");`
        },
        lamdera: {
          metric: "4.0 min · 0 loops",
          summary: "Lamdera's Evergreen pattern models schema migration as a pure typed function V1BackendModel -> V2BackendModel — if you forget to map a field, it won't compile.",
          file: "src/Migrations.elm",
          code: `migrateV1ToV2 : V1BackendModel -> V2BackendModel
migrateV1ToV2 old =
    { projects = old.projects
    , tasks = Dict.map (\\_ t -> upgradeTask t) old.tasks
    , nextProjectId = old.nextProjectId
    , nextTaskId = old.nextTaskId
    }`
        },
        prolog: {
          metric: "9.7 min · 0 loops",
          summary: "Instead of rewriting old task_fact/5 journal lines, Prolog adds a separate persistent predicate task_due_date_fact/2. Old journals replay cleanly with due_date defaulting to none.",
          file: "src/model.pl",
          code: `:- persistent
    project_fact(id:positive_integer, name:string, description:string),
    task_fact(id:positive_integer, project_id:positive_integer,
              title:string, status:atom, priority:atom),
    task_due_date_fact(task_id:positive_integer, due_date:string).`
        },
        phoenix: {
          metric: "3.9 min · 0 loops",
          summary: "Standard Ecto migration adds a nullable PostgreSQL date column; Ecto.Changeset validates strict YYYY-MM-DD before casting so calendar-invalid dates fail cleanly.",
          file: "priv/repo/migrations/*_add_due_date.exs",
          code: `alter table(:tasks) do
  add :due_date, :date, null: true
end`
        },
        postgrest: {
          metric: "3.6 min · 0 loops",
          summary: "Idempotent SQL migration script (ALTER TABLE ... ADD COLUMN IF NOT EXISTS due_date date) applied directly onto the live PostgreSQL cluster.",
          file: "sql/004_c1_due_date.sql",
          code: `ALTER TABLE private.tasks
  ADD COLUMN IF NOT EXISTS due_date date;`
        },
        gleam: {
          metric: "8.2 min · 2 loops",
          summary: "Extended the DSL grammar with optional date, regenerated SQLite schema + Gleam validators, and added an in-place ALTER TABLE migration (catching SQLite's 3-valued CHECK(NULL) trap!).",
          file: "priv/generated/schema.sql",
          code: `-- SQLite trap caught by tests:
-- CHECK(date(due_date) = due_date) lets '2026-13-01' pass (NULL != FALSE)!
-- Fixed with IS:
due_date TEXT CHECK (due_date IS NULL OR date(due_date) IS due_date)`
        },
        electric: {
          metric: "6.2 min · 1 loop",
          summary: "Startup migration checks PRAGMA table_info(tasks) and runs ALTER TABLE tasks ADD COLUMN due_date TEXT in place, paired with shared .cljc Gregorian date validation.",
          file: "src/project_pulse/store.clj",
          code: `;; Idempotent startup migration on existing SQLite DB:
(when-not (column-exists? conn "tasks" "due_date")
  (exec! conn "ALTER TABLE tasks ADD COLUMN due_date TEXT"))`
        }
      }
    }
  }
};
