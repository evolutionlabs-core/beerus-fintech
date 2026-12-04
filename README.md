# beerus-fintech

A fintech app built on [Beerus](https://github.com/evolutionlabs-core/beerus). Customers get their own account number, can be paid into from any bank, and can send money to other banks or to other customers in the app. Every customer's money sits in one pool account at a sponsor bank, and the app's own double-entry ledger tracks how much of it belongs to each customer.

Beerus is a copy of Nigeria's banking system (banks, NIBSS and the CBN) that runs on your laptop, so all the money is fake.

## Technologies

| What                                                   | Used for                                         |
| ------------------------------------------------------ | ------------------------------------------------ |
| [TanStack Start](https://tanstack.com/start)           | Full-stack React framework, server functions     |
| [TanStack Router](https://tanstack.com/router)         | File-based routing                               |
| [TanStack Query](https://tanstack.com/query)           | Data fetching and caching                        |
| [TanStack Form](https://tanstack.com/form)             | Forms                                            |
| [React](https://react.dev)                             | UI                                               |
| [HeroUI](https://heroui.com)                           | UI components                                    |
| [Tailwind CSS](https://tailwindcss.com)                | Styling                                          |
| [Phosphor Icons](https://phosphoricons.com)            | Icons                                            |
| [Drizzle ORM](https://orm.drizzle.team)                | Database schema, queries and migrations          |
| [PostgreSQL](https://www.postgresql.org)               | Database and ledger                              |
| [Nitro](https://nitro.build)                           | Server, webhook route and scheduled tasks        |
| [Vite+](https://viteplus.dev)                          | Toolchain: dev server, build, lint, format, test |
| [TypeScript](https://www.typescriptlang.org)           | Language                                         |
| [Beerus](https://github.com/evolutionlabs-core/beerus) | Local banking system the app runs against        |

## Requirements

- [Node.js](https://nodejs.org) 22.18 or newer
- [Vite+](https://viteplus.dev/guide/install): `curl -fsSL https://vite.plus | bash`
- [PostgreSQL](https://www.postgresql.org/download/) 17, running
- [Go](https://go.dev/dl/) 1.27 or newer, to build Beerus

## Setup

### 1. Clone and install

```bash
git clone https://github.com/evolutionlabs-core/beerus-fintech.git
cd beerus-fintech
vp install
```

### 2. Build Beerus

Build the latest Beerus from `main`. Don't use the Homebrew `beerus`: it's older and has no business API.

```bash
git clone https://github.com/evolutionlabs-core/beerus.git
cd beerus
go build -o /usr/local/bin/beerus ./cmd/beerus
beerus help
```

To update it later, run `git pull` and the `go build` line again.

### 3. Start Beerus and create two banks

Use a folder outside this repo.

```bash
mkdir ~/beerus-local && cd ~/beerus-local
beerus init
beerus up
```

`beerus up` keeps running, so leave that terminal open. In a second terminal in `~/beerus-local`:

```bash
beerus bank create --name "YOUR_BANK_NAME" --id YOUR_BANK_ID
beerus bank create --name "Access Bank" --id access
```

- **The first bank is your sponsor bank:** the bank the app registers with as a business, which holds the pool account. Choose any name and ID, for example `--name "Wema Bank" --id wema`. The rest of this guide calls it `YOUR_BANK_ID`.
- **The second bank plays "another bank":** it pays your customers and receives money they send. The examples use Access Bank, but any name works.

### 4. Register the app as a business at your bank

```bash
beerus business add --bank YOUR_BANK_ID --name "Beerus Fintech" --webhook-url http://localhost:3000/webhooks/beerus
```

It prints the business ID, the pool account, the business API URL and a key. **Copy the key now: it's shown only once.** If you lose it, run `beerus business rekey BUSINESS_ID --bank YOUR_BANK_ID`.

Then get the key Beerus signs webhooks with. Copy the `Signing key:` line (not the "Webhook public key" from `beerus info`, which is for Connect):

```bash
beerus business webhooks --bank YOUR_BANK_ID
```

### 5. Configure the app

Back in this repo:

```bash
cp .env.example .env
```

| Variable                    | Where it comes from                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `DATABASE_URL`              | Your Postgres database, e.g. `postgresql://USER:PASSWORD@localhost:5432/beerus_fintech` |
| `BEERUS_URL`                | The business API URL from step 4                                                        |
| `BUSINESS_KEY`              | The key from step 4                                                                     |
| `BANK_NAME`                 | The name you gave your bank in step 3                                                   |
| `BANK_CODE`                 | Your bank's NIP code: the first entry of `GET /banks` (below)                           |
| `BEERUS_WEBHOOK_PUBLIC_KEY` | The signing key from step 4                                                             |

Check the key works, and find `BANK_CODE`:

```bash
curl -H "Authorization: Bearer YOUR_BUSINESS_KEY" YOUR_BEERUS_URL/accounts
curl -H "Authorization: Bearer YOUR_BUSINESS_KEY" YOUR_BEERUS_URL/banks
```

The first returns your pool account. The first entry of the second is your bank's code.

### 6. Set up the database and run

```bash
vp run db:migrate
vp run db:seed
vp run dev
```

- `db:seed` creates the ledger's system accounts (pool, in flight, fees, stamp duty, bank charges). It's safe to run again.
- `vp run dev` starts the app on [localhost:3000](http://localhost:3000), the port the webhook URL from step 4 points at. Use `vp run dev`, not `vp dev`: the built-in command uses a different port.

## Try it

1. Open [localhost:3000](http://localhost:3000) and create an account. You get a virtual account number at your bank.
2. Make a payer at Access Bank and give them money. Use the customer ID and account number the commands print (the account is `0000000011` on a fresh Beerus):

   ```bash
   beerus customer create --bank access --name "Ada Obi" --phone 08031234567 --dob 1990-05-14
   beerus account open --bank access --customer CUSTOMER_ID --type savings
   beerus deposit 0000000011 --bank access --amount 50000
   ```

3. Pay your account from Access Bank:

   ```bash
   beerus transfer --from 0000000011 --from-bank access --to YOUR_ACCOUNT_NUMBER --to-bank YOUR_BANK_ID --amount 20000 --narration "Top up"
   ```

   Beerus sends the app a `transfer.credited` webhook, and the money shows on the home screen after a reload.

4. Send money from the app to Ada's account (`0000000011`, Access Bank), or to another customer in the app.

## Background jobs

These run on their own while the app is running:

| Task              | When                                     | Run it by hand                                                      |
| ----------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| `transfers:check` | Every 30 seconds                         | `curl localhost:3000/_nitro/tasks/transfers:check`                  |
| `reconcile:daily` | Every day at 00:30, for the previous day | `curl 'localhost:3000/_nitro/tasks/reconcile:daily?day=YYYY-MM-DD'` |

- `transfers:check` asks Beerus about sends still pending after 2 minutes, and settles or refunds them.
- `reconcile:daily` compares the ledger with the pool account's statement. It saves the result in the `reconciliations` table (view it with `vp run db:studio`).

## Handy Beerus commands

| Command                                                          | What it does                                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `beerus business webhooks --bank YOUR_BANK_ID`                   | Every webhook sent to the app, its status, and the signing key                   |
| `beerus business webhooks replay WEBHOOK_ID --bank YOUR_BANK_ID` | Sends a webhook again                                                            |
| `beerus accounts --bank access`                                  | Access Bank accounts and balances                                                |
| `beerus statement 0000000011 --bank access`                      | One account's history                                                            |
| `beerus fault timeout --bank access --outcome credited`          | The next transfer to Access Bank times out, to test stuck transfers              |
| `beerus fault drop-response --bank YOUR_BANK_ID`                 | The next send succeeds, but the app never gets the answer                        |
| `beerus reset beerus`                                            | Deletes everything in this Beerus. Start again from step 3; you'll get a new key |

## Scripts

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `vp run dev`         | Start the app on port 3000                           |
| `vp check`           | Format, lint and type check                          |
| `vp test`            | Run tests                                            |
| `vp run build`       | Production build                                     |
| `vp run db:generate` | Create a migration after changing `src/db/schema.ts` |
| `vp run db:migrate`  | Apply migrations                                     |
| `vp run db:studio`   | Browse the database in Drizzle Studio                |

## If something goes wrong

- **`database_url is required` or `cannot reach Postgres` from Beerus:** Postgres isn't running. On macOS: `brew services start postgresql@17`.
- **`port ... is already in use`:** another `beerus up` is still running. Stop it with Ctrl+C.
- **`401 unauthenticated` from Beerus:** wrong `BUSINESS_KEY`. Rekey as in step 4.
- **`BEERUS_URL, BUSINESS_KEY, BANK_NAME and BANK_CODE must be defined`:** a variable is missing from `.env`. Restart the app after changing it.
- **`System account pool is missing`:** run `vp run db:seed`.
- **Payments don't show up:** check `beerus business webhooks --bank YOUR_BANK_ID`. The webhook URL must match the app's port, and `BEERUS_WEBHOOK_PUBLIC_KEY` must be the signing key.

For more background on how the app and Beerus fit together, see [#20](https://github.com/evolutionlabs-core/beerus-fintech/issues/20) and the [Beerus README](https://github.com/evolutionlabs-core/beerus#readme).
