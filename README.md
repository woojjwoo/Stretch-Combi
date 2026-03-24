# StretchRelief

Crowd-sourced stretch rankings by body area. Users vote on what actually reduces their pain.

## Stack
- Expo + React Native
- Firebase Firestore (real-time votes)
- Anonymous voting via AsyncStorage

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create a Firebase project
1. Go to https://console.firebase.google.com
2. Create a new project
3. Add a Web app
4. Copy the config into `lib/firebase.ts` and `scripts/seed.ts`
5. Enable Firestore in the Firebase console

### 3. Create Firestore index
In Firebase console → Firestore → Indexes, add a composite index:
- Collection: `stretches`
- Fields: `area` (Ascending), `upvotes` (Descending)

### 4. Seed the database
```bash
npm run seed
```

### 5. Run the app
```bash
npm start
```

## Project structure
```
app/
  _layout.tsx       # Root navigation
  add.tsx           # Add a stretch (modal)
  tabs/
    _layout.tsx     # Tab navigation
    index.tsx       # Home screen — ranked stretches
lib/
  firebase.ts       # Firestore config + helpers
scripts/
  seed.ts           # One-time seed script
  seed-data.json    # 36 starter stretches across 6 body areas
```
