# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- **Presentation tier decision:** implement React pages for each resource on the existing routes, using `src/api/client.ts` for URL construction and `fetch` calls. Each page must explicitly manage loading, success, empty, and error states with accessible text, including `role="status"` and `role="alert"`.
- **Logic tier decision:** keep Express routes small and delegate validation and business rules to service functions with explicit contracts. IDs and invalid input must be validated before queries to avoid Mongoose cast errors and 500 responses; expected client responses must use deliberate 4xx statuses, and successful operations must use 200 or 201.
- **Data tier decision:** keep required fields and integrity rules in Mongoose schemas, use the shared database configuration, and do not replace shared connection logic with local connections in services. The seed must use upserts for stable records, preserve data that is not managed fixture data, and reconcile a demo user's previous team membership when moving that fixture.
- **Activity tracking approach:** validate `userId` and `teamId` as valid ObjectIds and verify that their corresponding user and team exist before creating an activity. The API accepts `type` and `minutes`, calculates `points` deterministically (the initial contract may use minutes as the point base), and sets `occurredAt` when the activity is created. Reference or input failures must produce 4xx responses, never 500 responses caused by cast errors.
- **Team management approach:** require `name` and `mascot` according to the schemas and contract, default `members` to an empty array, and preserve provided IDs when creating and listing teams. A team without a name must return 400.
- **Leaderboard approach:** aggregate activity `points` by team, sort by descending total points, and assign sequential ranks starting at 1. For ties, use the team name as a deterministic secondary sort criterion while preserving sequential ranks.
- **Workout suggestions approach:** find the user by the email route parameter; a nonexistent or unknown email must produce a 4xx response (for example, 404). Derive the preferred focus from the user's goal or recent activity, select workouts whose `focus` matches, and place the matching result first. The suggestion must include a `reason` explaining the match.

## Test plan

Run the commands from the repository root in the following order to isolate dependencies:

1. **Data-tier contracts**
   - Command: `npm run test:data --prefix octofit-tracker/backend`
   - Purpose: validate required fields and relationships in Mongoose schemas, as well as stable, idempotent seed data.
   - Failure interpretation: missing required fields or validation for `User`, `Team`, `Activity`, or `Workout` indicates a data-layer problem. Seed test failures may indicate unlinked data, missing fixtures, or non-idempotent effects. This stage must pass before API implementation.

2. **Logic/API contracts**
   - Command: `npm run test:api --prefix octofit-tracker/backend`
   - Purpose: validate routes, services, create/list operations, deliberate input validation, leaderboard behavior, and suggestions.
   - Failure interpretation: a 501 response for an implementable operation indicates unfinished service/stub code; a 500 response for invalid input indicates inadequate validation/cast handling; empty or incorrectly ordered responses indicate missing aggregation or rules; incorrect suggestions indicate missing user, activity/goal, and workout matching logic. This stage must pass before frontend work.

3. **Presentation contracts**
   - Command: `npm test --prefix octofit-tracker/frontend`
   - Purpose: validate navigation, API consumption, rendered data, and accessible loading, empty, and error states.
   - Failure interpretation: “Implementation pending” text or missing data indicates pages that are not connected yet; missing loading, empty, or error states indicates absent accessible states or roles; workout request failures indicate an incorrect URL or API client implementation. Keep mocks focused on contracts; overly broad mocks may hide regressions.

4. **Backend build**
   - Command: `npm run build --prefix octofit-tracker/backend`
   - Purpose: verify backend TypeScript types and compilation.
   - Failure interpretation: type, import, or configuration errors should be fixed without changing the tested contract unless a test reveals an incorrect decision.

5. **Frontend build**
   - Command: `npm run build --prefix octofit-tracker/frontend`
   - Purpose: verify frontend TypeScript types and the Vite production bundle.
   - Failure interpretation: component, type, import, or build configuration errors should be resolved before delivery; uncovered runtime failures may require returning to the presentation tests.

Expected outcome by stage: data -> API -> frontend -> builds. Do not advance to the next layer when the current stage still fails unless a failure explicitly depends on another stage identified above. After all checks pass, the application may be reviewed by the learner and committed and submitted by them; this exercise must not commit, push, or open pull requests automatically.
