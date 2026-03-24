/**
 * One-time seed script — run after setting up Firebase:
 *   npx ts-node scripts/seed.ts
 */
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import seedData from './seed-data.json';

// Paste your Firebase config here (same as lib/firebase.ts)
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function seed() {
  let total = 0;
  for (const [area, stretches] of Object.entries(seedData)) {
    for (const stretch of stretches as any[]) {
      await addDoc(collection(db, 'stretches'), {
        ...stretch,
        area,
        upvotes: 0,
        downvotes: 0,
        createdAt: serverTimestamp(),
      });
      total++;
      console.log(`✓ ${area} — ${stretch.name}`);
    }
  }
  console.log(`\nDone! Seeded ${total} stretches.`);
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
