import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// Blueprint constraints from firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  OWNER_ID_MAX: 128,
  OWNER_ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  COUNTRY_MAX: 60,
  BIRTHDAY_COUNTRY_MAX: 100,
  NOTE_MAX: 1000,
  DREAM_DESTINATIONS_MAX_ITEMS: 5,
  DREAM_DESTINATION_ITEM_MAX: 80,
};

export interface PassportJournalState {
  indiaUnlocked: boolean;
  dreamDestinations: string[];
  birthday26Country: string;
  birthday26Note: string;
  thankYouMessageForGanesh: string;
  q1Country: string;
  q1Note: string;
  q2Country: string;
  q2Note: string;
  q3Country: string;
  q3Note: string;
  q4Country: string;
  q4Note: string;
  q5Note: string;
  q6Country: string;
  q6Note: string;
  q7Note: string;
  q8Country: string;
  q8Note: string;
  q9Country: string;
  q9Note: string;
  q10Note: string;
}

export const INITIAL_JOURNAL_STATE: PassportJournalState = {
  indiaUnlocked: false,
  dreamDestinations: [],
  birthday26Country: '',
  birthday26Note: '',
  thankYouMessageForGanesh: '',
  q1Country: '',
  q1Note: '',
  q2Country: '',
  q2Note: '',
  q3Country: '',
  q3Note: '',
  q4Country: '',
  q4Note: '',
  q5Note: '',
  q6Country: '',
  q6Note: '',
  q7Note: '',
  q8Country: '',
  q8Note: '',
  q9Country: '',
  q9Note: '',
  q10Note: '',
};

const LOCAL_STORAGE_KEY = 'xiqui_25_diplomatic_passport_v1';

export function sanitizeJournalState(state: PassportJournalState): PassportJournalState {
  const cleanCountry = (val: string) => (val || '').slice(0, BLUEPRINT_LIMITS.COUNTRY_MAX);
  const cleanNote = (val: string) => (val || '').slice(0, BLUEPRINT_LIMITS.NOTE_MAX);
  const cleanDreams = (Array.isArray(state.dreamDestinations) ? state.dreamDestinations : [])
    .slice(0, BLUEPRINT_LIMITS.DREAM_DESTINATIONS_MAX_ITEMS)
    .map((item) => String(item).slice(0, BLUEPRINT_LIMITS.DREAM_DESTINATION_ITEM_MAX))
    .filter((item) => item.length >= 1);

  return {
    indiaUnlocked: Boolean(state.indiaUnlocked),
    dreamDestinations: cleanDreams,
    birthday26Country: (state.birthday26Country || '').slice(0, BLUEPRINT_LIMITS.BIRTHDAY_COUNTRY_MAX),
    birthday26Note: cleanNote(state.birthday26Note),
    thankYouMessageForGanesh: cleanNote(state.thankYouMessageForGanesh),
    q1Country: cleanCountry(state.q1Country),
    q1Note: cleanNote(state.q1Note),
    q2Country: cleanCountry(state.q2Country),
    q2Note: cleanNote(state.q2Note),
    q3Country: cleanCountry(state.q3Country),
    q3Note: cleanNote(state.q3Note),
    q4Country: cleanCountry(state.q4Country),
    q4Note: cleanNote(state.q4Note),
    q5Note: cleanNote(state.q5Note),
    q6Country: cleanCountry(state.q6Country),
    q6Note: cleanNote(state.q6Note),
    q7Note: cleanNote(state.q7Note),
    q8Country: cleanCountry(state.q8Country),
    q8Note: cleanNote(state.q8Note),
    q9Country: cleanCountry(state.q9Country),
    q9Note: cleanNote(state.q9Note),
    q10Note: cleanNote(state.q10Note),
  };
}

export function loadLocalJournal(): PassportJournalState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return INITIAL_JOURNAL_STATE;
    const parsed = JSON.parse(raw);
    return sanitizeJournalState({ ...INITIAL_JOURNAL_STATE, ...parsed });
  } catch {
    return INITIAL_JOURNAL_STATE;
  }
}

export function saveLocalJournal(state: PassportJournalState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sanitizeJournalState(state)));
  } catch {
    // Fallback if storage is restricted
  }
}

export async function loadCloudJournal(user: User): Promise<PassportJournalState | null> {
  if (!user?.uid || !BLUEPRINT_LIMITS.OWNER_ID_PATTERN.test(user.uid)) return null;
  const path = `passportJournals/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'passportJournals', user.uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<PassportJournalState>;
    return sanitizeJournalState({ ...INITIAL_JOURNAL_STATE, ...data });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudJournal(user: User, state: PassportJournalState): Promise<void> {
  if (!user?.uid || !BLUEPRINT_LIMITS.OWNER_ID_PATTERN.test(user.uid)) return;
  const sanitized = sanitizeJournalState(state);
  const path = `passportJournals/${user.uid}`;
  const docRef = doc(db, 'passportJournals', user.uid);

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        ownerId: user.uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      path
    );
  }
}

export { signInWithPopup, firebaseSignOut, onAuthStateChanged };
export type { User };
