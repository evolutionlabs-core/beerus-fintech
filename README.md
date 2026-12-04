# Beerus Fintech

An example fintech app that runs on [Beerus](https://github.com/evolutionlabs-core/beerus), a copy of Nigeria's banking system on your laptop. It shows what your fintech looks like connected to Beerus, and gives you a working app to break and test things with before you try them on your own.

## What it does

- **Open an account.** Sign up with a name and a 4-digit PIN and get an account number at your sponsor bank.
- **Get paid.** Anyone at another bank can send money to that account number. It lands in the app in seconds.
- **Send money.** Pay any account at another bank, with the NIP fee and stamp duty shown up front, or pay another customer in the app for free.
- **See your history.** Every transaction, with receipts and statements you can print or share.

## What you can use it for

- **See how your app plugs into Beerus.** It uses the same business API, webhooks and pool account your fintech would. Copy what you need.
- **Try things before your app does.** Receive, send, charge fees and check transfers against real banking behaviour, with fake money.
- **Break things on purpose.** Take a bank down, time out a transfer or drop a response, and see how the app settles or refunds it.
- **Check the books.** Reconcile the ledger against the bank statement and see what a mismatch looks like.

## Get started

You need:

- [Node.js](https://nodejs.org) 22.18 or newer
- [Vite+](https://viteplus.dev/guide/install): `curl -fsSL https://vite.plus | bash`
- [PostgreSQL](https://www.postgresql.org/download/) 17, running
- [Beerus](https://github.com/evolutionlabs-core/beerus) 0.4.0 or newer

Install the app:

```bash
git clone https://github.com/evolutionlabs-core/beerus-fintech.git
cd beerus-fintech
vp install
```

Install Beerus:

```bash
brew install evolutionlabs-core/tap/beerus
```

Or download it from [Releases](https://github.com/evolutionlabs-core/beerus/releases).

## Run it with Beerus

### 1. Start Beerus

Skip this if Beerus is already running. `beerus up` keeps running, so run the next `beerus` commands in another terminal, in the same folder.

```bash
beerus init
beerus up
```

### 2. Create the banks

```bash
beerus bank create --name "Bank A"
beerus bank create --name "Bank B"
```

- **Bank A** is your sponsor bank. Your app registers with it.
- **Bank B** is every other bank. It pays your customers and receives what they send.

### 3. Register your app at Bank A

Registering gives your app a pool account at Bank A, which holds all your customers' money, and a key for the business API.

```bash
beerus business add --bank bank-a --name "Beerus Fintech" --webhook-url http://localhost:3000/webhooks/beerus
```

| Flag            | What it is                                                                             |
| --------------- | -------------------------------------------------------------------------------------- |
| `--bank`        | Your sponsor bank                                                                      |
| `--name`        | Your app's name. Payers see it when they look up a customer's account                  |
| `--webhook-url` | Where Beerus tells your app that money arrived. This app listens on `/webhooks/beerus` |

It prints the business ID, the pool account, the business API URL and the key. **Copy the key now: it's shown once.**

Then get the key Beerus signs webhooks with, from the `Signing key:` line:

```bash
beerus business webhooks --bank bank-a
```

### 4. Connect the app

In `beerus-fintech`:

```bash
createdb beerus_fintech
cp .env.example .env
```

Fill in `.env`:

| Variable                    | Value                                              |
| --------------------------- | -------------------------------------------------- |
| `DATABASE_URL`              | `postgresql://localhost:5432/beerus_fintech`       |
| `SESSION_SECRET`            | The output of `openssl rand -base64 32`            |
| `BEERUS_URL`                | The business API URL from step 3                   |
| `BUSINESS_KEY`              | The key from step 3                                |
| `BEERUS_WEBHOOK_PUBLIC_KEY` | The signing key from step 3                        |
| `BANK_NAME`                 | `Bank A`                                           |
| `BANK_CODE`                 | `000001`, if Bank A was the first bank you created |

### 5. Run the app

```bash
vp run db:migrate
vp run db:seed
vp run dev
```

Open [localhost:3000](http://localhost:3000).

## Try it

1. **Open an account.** Sign up at [localhost:3000](http://localhost:3000) and note your account number.
2. **Give Ada at Bank B some money.** Use the customer ID and account number each command prints.

   ```bash
   beerus customer create --bank bank-b --name "Ada Obi" --phone 08031234567 --dob 1990-05-14
   beerus account open --bank bank-b --customer CUSTOMER_ID --type savings
   beerus deposit ADA_ACCOUNT --bank bank-b --amount 50000
   ```

3. **Get paid.** Ada sends you ₦20,000. Your balance goes up a moment later.

   ```bash
   beerus transfer --from ADA_ACCOUNT --from-bank bank-b --to YOUR_ACCOUNT --to-bank bank-a --amount 20000
   ```

4. **Send money out.** In the app, send ₦10,000 to Ada at Bank B. The fee and stamp duty show before you confirm.
5. **Pay another customer.** Open a second account in a private window, then send it money with **To Beerus users**. It's free and instant.

## Break things

Each one sets up a failure in Beerus, then you send money in the app and watch what happens.

### A transfer times out and fails

```bash
beerus fault timeout --bank bank-b --outcome failed
```

Send money to Ada. The app shows it pending. About 2 minutes later it's marked failed and the money is back in your balance.

### A transfer times out but goes through

```bash
beerus fault timeout --bank bank-b --outcome credited
```

Send money to Ada. The app shows it pending. About 2 minutes later it's marked successful. Ada has the money and you're charged once.

Don't want to wait 2 minutes? Tell Beerus to check timed-out transfers after 20 seconds, then tap **Check status** on the pending transfer:

```bash
beerus export -o setup.yaml
```

Set `tsq_after: 20s` in `setup.yaml`, then:

```bash
beerus apply -f setup.yaml
```

### The bank's answer gets lost

```bash
beerus fault drop-response --bank bank-a
```

Send money to Ada. The transfer goes through, but the app never hears back. A few seconds later it finds out the money arrived and marks it successful. Ada gets it once.

### Bank B goes down

```bash
beerus fault down --bank bank-b
```

Try to send money to Ada. The app can't look up her account, so you can't send. Bring Bank B back with:

```bash
beerus fault clear --bank bank-b
```

### Someone fakes a payment

```bash
curl -X POST localhost:3000/webhooks/beerus -d '{"type":"transfer.credited"}'
```

The app rejects it with `401`, because it isn't signed by Beerus. Your balance doesn't change.

### Money arrives that the app can't place

Ada pays your pool account (from step 3) instead of a customer:

```bash
beerus transfer --from ADA_ACCOUNT --from-bank bank-b --to POOL_ACCOUNT --to-bank bank-a --amount 700
```

The app reconciles its ledger against Bank A's statement every night at 00:30. Run it now for today:

```bash
curl -X POST "localhost:3000/_nitro/tasks/reconcile:daily?day=$(date +%F)"
```

The result is a `mismatch` of ₦700 with the payment's details. It's saved in the `reconciliations` table: browse it with `vp run db:studio`.

## If something goes wrong

- **Money sent to you doesn't show:** run `beerus business webhooks --bank bank-a`. Check the webhook URL uses port 3000 and `BEERUS_WEBHOOK_PUBLIC_KEY` is the signing key.
- **`401 unauthenticated`:** wrong `BUSINESS_KEY`. Get a new one with `beerus business rekey BUSINESS_ID --bank bank-a`.
- **`System account pool is missing`:** run `vp run db:seed`.
- **Start over:** `beerus reset beerus` deletes everything. Start again from step 1, and update `.env` with the new key.
