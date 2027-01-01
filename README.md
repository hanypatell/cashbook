# Cashbook

An installable cash book web app (PWA): keep separate books, record Cash In and Cash Out, and see the running balance. It works offline and syncs when the internet is back.

Live: https://cashbook.patel-hany-16.workers.dev

## Features
- Multiple cash books per person, with running balances
- Email and Google sign-in; each person can only read and write their own data (`firestore.rules`)
- Offline entries through Firestore's local cache
- PDF report and CSV export (Gujarati text supported)

## Tech stack
React, Vite, Tailwind CSS, Firebase Auth, Cloud Firestore, Cloudflare Workers

## Run it
```bash
npm install
npm run dev
```
