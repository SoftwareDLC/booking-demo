# Slotfern booking demo

A tiny appointment booking app that shows how [SoftwareDLC](https://github.com/SoftwareDLC/plugins)
works: the product, its design and its code are described in one graph, and people and agents
plan changes there before writing code.

Slotfern is a made-up booking company, and the app is the booking page of one of its customers,
Corner Salon. It has four screens and four tables, so you can read all of it in a few minutes.

## Run the app

You need Node.js 22.18 or newer. There is no account or database to set up.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Data is kept in an embedded Postgres in `.data/`; delete that folder
to start over. To use your own Postgres instead, set `DATABASE_URL`.

The schedule is for staff. Choose **Sign in as demo staff**, or use `demo@cornersalon.example` with
the password `demo-staff`.

## Look at the graph

The graph works on your machine, with no SoftwareDLC account.

```sh
npm install -g @software-dlc/cli
npm run graph
```

Then ask it something:

```sh
sdlc workspace find cancel booking              # what do we know about cancelling?
sdlc workspace find --type story                # every story
sdlc workspace show <id>                        # its acceptance criteria, relations and code
echo lib/bookings.ts | sdlc workspace blast-radius --files-from -   # what does this file reach?
```

Or open the folder in your coding agent and ask, "What would be affected if customers could add a
note to a booking?" [AGENTS.md](AGENTS.md) tells it how to use the graph.

## What is where

| Path | What it holds |
|---|---|
| `app/` | The screens and API routes |
| `lib/bookings.ts` | The booking rules |
| `lib/staff.ts` | Staff sign-in: password checks and sessions |
| `db/migrations/` | The tables, including the rule that stops double booking |
| `graph/` | The tracked copy of the graph, one file per node and relationship |

`npm test` runs the tests on an in-memory Postgres.

## Deploy it

Import the repository into Vercel and add a Neon database from its Marketplace, which sets
`DATABASE_URL`. Each deployment applies new migrations before it builds.

The demo account's password is public, so anyone can see the schedule. Use made-up data only.

## License

[MIT](LICENSE)
