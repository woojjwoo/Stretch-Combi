import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  increment,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';

// TODO: Replace with your Firebase project config
// Go to https://console.firebase.google.com → Project settings → Your apps
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// --- Types ---
export interface Stretch {
  id: string;
  name: string;
  how: string;
  duration: string;
  area: string;
  upvotes: number;
  downvotes: number;
  helpRate: number; // upvotes / total votes, 0-100
  createdAt: any;
}

// --- Queries ---

export async function getStretchesByArea(area: string): Promise<Stretch[]> {
  const q = query(
    collection(db, 'stretches'),
    where('area', '==', area),
    orderBy('upvotes', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    const total = (data.upvotes || 0) + (data.downvotes || 0);
    return {
      id: d.id,
      ...data,
      helpRate: total > 0 ? Math.round((data.upvotes / total) * 100) : 0,
    } as Stretch;
  });
}

export async function voteStretch(id: string, vote: 'up' | 'down') {
  const ref = doc(db, 'stretches', id);
  await updateDoc(ref, {
    [vote === 'up' ? 'upvotes' : 'downvotes']: increment(1),
  });
}

export async function addStretch(stretch: Omit<Stretch, 'id' | 'upvotes' | 'downvotes' | 'helpRate' | 'createdAt'>) {
  await addDoc(collection(db, 'stretches'), {
    ...stretch,
    upvotes: 0,
    downvotes: 0,
    createdAt: serverTimestamp(),
  });
}
