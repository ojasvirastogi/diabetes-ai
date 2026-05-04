# Debales AI Internship Assignment

Multi-tenant AI sales assistant built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB/Mongoose, Zod, and TanStack Query.

## Quick Start

```bash
npm install
copy .env.example .env.local
npm run seed
npm run dev
```

Open `http://localhost:3000/projects/acme-ai/chat`.

Required env:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/debales_ai_assignment
```

Optional AI envs:

```bash
GEMINI_API_KEY=
OPENROUTER_API_KEY=
```

If no AI key is present, chat still works with a deterministic service-layer fallback. If a provider rate-limits or fails, the service catches it and returns the fallback response.

## Docker

```bash
docker compose up --build
docker compose exec app npm run seed
```

Then open `http://localhost:3000/projects/acme-ai/chat`.

## Demo Users

Use the selector in the top bar.

- `admin@acme.test` / Ava Admin: admin in `acme-ai`, member in `beta-retail`
- `member@acme.test` / Milo Member: member in `acme-ai`

Server-side authorization is enforced in route handlers through services and pure access rules. Milo can use chat but receives `403` on `/projects/acme-ai/admin`.

## Architecture

Layering:

- Access rules: `lib/access/rules.ts`
- Zod schemas: `lib/schemas/*`
- Mongoose models: `lib/models/*`
- Services: `lib/services/*`
- Route handlers: `app/api/**/route.ts`
- TanStack hooks: `lib/hooks/*`
- UI: `components/*` and `app/projects/[projectSlug]/*`

Tenant model:

- `projects`: tenant boundary with `slug`
- `productinstances`: product installed into a project, with integration toggles
- `users`: demo users with project memberships and roles
- `conversations`: scoped by `projectId` and `productInstanceId`
- `dashboardconfigs`: MongoDB-driven admin dashboard layout

## Config-Driven Admin Dashboard

The admin dashboard is the required config-driven area:

```txt
/projects/acme-ai/admin
```

Collection/document:

```txt
dashboardconfigs
Find the document whose projectId matches the acme-ai project _id.
```

To verify DB-driven rendering:

1. Open MongoDB Compass.
2. In `projects`, find `{ "slug": "acme-ai" }` and copy `_id`.
3. In `dashboardconfigs`, find `{ "projectId": ObjectId("<copied id>") }`.
4. Edit `title`, reorder `sections[0].widgets`, or change `sections[1].widgets[1].items`.
5. Refresh `/projects/acme-ai/admin`.

Only the admin dashboard changes from this document. The chat shell is conventional React/routing.

Example MongoDB update:

```js
db.dashboardconfigs.updateOne(
  { projectId: ObjectId("<acme project id>") },
  {
    $set: {
      title: "Live MongoDB Admin Console",
      "sections.1.widgets.1.items.0": "This line was edited directly in MongoDB."
    }
  }
)
```

## Integrations

Integration toggles live on `productinstances.integrations`:

```js
{
  shopify: true,
  crm: true
}
```

Turn either value off in MongoDB and send a chat message. The assistant steps will reflect that the disabled integration was skipped.

## What Is Mocked

- Authentication is a fixed demo-user cookie selected from seeded users.
- Shopify-style and CRM-style integrations are simulated in `lib/services/integration-service.ts`.
- AI uses Gemini or OpenRouter when keys are present, with a controlled fallback for missing keys, failures, or rate limits.

## Verification

Already checked locally:

```bash
npm run build
npm run lint
```

For the submission Loom, record:

1. Login as Ava Admin and open `/projects/acme-ai/admin`.
2. Show `dashboardconfigs` in MongoDB Compass.
3. Edit the dashboard title or widget item.
4. Refresh the admin page and show the visible change.
5. Switch to Milo Member and show the admin route returns a protected error.
