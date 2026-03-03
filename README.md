# Job Notification Tracker – Test Checklist System

This project contains a minimal Job Notification Tracker shell with a built-in
test checklist and ship gate.

## Scripts

- `npm install` – install dependencies
- `npm run dev` – run the app in development (Vite dev server)
- `npm run build` – build for production
- `npm run preview` – preview the production build

## Key Routes

- `/jt/07-test` – Built-In Test Checklist
- `/jt/08-ship` – Ship gate (locked until all 10 tests are checked)

Checklist status is stored in `localStorage` under the key
`jobTrackerTestStatus`.

