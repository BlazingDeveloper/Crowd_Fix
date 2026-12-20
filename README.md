# CrowdFix

Report civic problems in public, support the reports that matter to you, and see whether they get fixed. Reports and reviews are stored by a smart contract on Aptos, so nobody can quietly remove or change them.

![CrowdFix showing three reports with their status, location and support count](docs/app.jpg)

## What it does

- **Report** a problem with a category, description, map location and optional photo link
- **Support** a report, once per account
- **Review** reports as the official account, with the most supported first
- **Earn points** when a report you made is resolved, and build a streak by reporting on consecutive days

## Try it

You need Node.js 22.18+. The app starts in **demo mode**, with sample data saved in your browser. You don't need a wallet or a blockchain.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Run it on Aptos

You need the [Aptos CLI](https://aptos.dev/build/cli) and an Aptos wallet. The account that publishes the contract becomes the reviewer.

```bash
cd move
aptos init --network testnet
aptos move publish --named-addresses crowdfix=default
```

Copy `frontend/.env.example` to `frontend/.env.local`, set `NEXT_PUBLIC_MODULE_ADDRESS` to your account address, and restart the app.

## Contract rules

| Function | Who | Rule |
|---|---|---|
| `report_issue` | Anyone | Text fields are required and have length limits |
| `vote_issue` | Anyone | One vote per account per issue |
| `resolve_issue` | Reviewer | Pending issues only. Gives the reporter 10 points |
| `reject_issue` | Reviewer | Pending issues only. Gives no points |

A reviewed issue can't be reviewed again, so points can't be given twice.

## How it fits together

```
move/sources/crowdfix.move    Smart contract and its tests
frontend/src/lib/             One data interface with two versions: contract and demo
frontend/src/app/             Reports, report form, review and profile pages
```

Built with Move, Next.js, TypeScript, Tailwind CSS and Leaflet.

## Tests

```bash
cd frontend && npm test
cd move && aptos move test --dev
```

## Limits

- No contract is currently published for this version.
- One account reviews every report.
- Photos are links. The app doesn't upload files.
- On-chain reports are public and permanent, including the reporter's address and the location.

This is a team project.
