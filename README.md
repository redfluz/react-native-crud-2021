# React Native CRUD (2021 → Expo + SQLite)

[![IMAGE ALT TEXT](http://img.youtube.com/vi/mT0aJuuC7og/0.jpg)](http://www.youtube.com/watch?v=mT0aJuuC7og "React Native Crud in 2021")

The original 2021 tutorial (4 videos) covered CRUD in React Native against a PHP/MySQL backend.
This is the modernized version of that demo: the same simple CRUD idea rebuilt with **Expo SDK 58**,
**Expo Router** and **on-device SQLite** (`expo-sqlite`). No PHP, no MySQL, no API server - the
database runs on the phone itself. **Android only.**

For real developers there is still room to think further (sync, auth, etc.), but this remains just a
tutorial, now without a backend to maintain.

## Run

```bash
npm install
npx expo start --android   # or: npm run android
```

`expo-sqlite` is included in Expo Go, so no development build is required for this demo.

## What it does

- List all people (tap a row to edit, Delete to remove)
- Create a person with name and age
- Edit an existing person
- Everything is stored locally in `crud.db` and survives app restarts

## Structure

- `src/app/_layout.tsx` - root stack + `SQLiteProvider` (runs migrations on startup)
- `src/app/index.tsx` - list screen
- `src/app/form.tsx` - create/edit form
- `src/lib/db.ts` - schema/migrations and CRUD helpers

## Database

Table `people`:

| column   | type    | notes                     |
| -------- | ------- | ------------------------- |
| personId | INTEGER | primary key, autoincrement |
| name     | TEXT    | required                  |
| age      | INTEGER | required                  |

Migrations are tracked with `PRAGMA user_version` so new schema changes can be appended in
`migrateDbIfNeeded` without losing existing data.
