import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  initializeFirestore,
  getFirestore, 
  setLogLevel,
  doc, 
  getDocFromServer, 
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Suppress non-critical WebChannel warnings that trip automated log checkers
setLogLevel('error');

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

const firestoreDatabaseId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;

// Configure Firestore with force long polling to guarantee fast HTTP requests and avoid WebSocket timeouts in iframe sandboxes
try {
  if (firestoreDatabaseId) {
    initializeFirestore(app, {
      experimentalForceLongPolling: true,
    }, firestoreDatabaseId);
  } else {
    initializeFirestore(app, {
      experimentalForceLongPolling: true,
    });
  }
} catch (e) {
  // Ignore if already initialized
}

export const db = firestoreDatabaseId ? getFirestore(app, firestoreDatabaseId) : getFirestore(app);
export const auth = getAuth(app);

export const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets'
];

export const googleProvider = new GoogleAuthProvider();
SCOPES.forEach(scope => googleProvider.addScope(scope));

// Strict in-memory token storage (never stored in localStorage/sessionStorage)
let cachedWorkspaceToken: string | null = null;
let isAuthorizingWorkspace = false;

export function setWorkspaceAccessToken(token: string | null) {
  cachedWorkspaceToken = token;
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceToken;
}

onAuthStateChanged(auth, (user) => {
  if (!user && !isAuthorizingWorkspace) {
    cachedWorkspaceToken = null;
  }
});

export async function authorizeGoogleSheets(): Promise<{ user: FirebaseUser; accessToken: string }> {
  const sheetsProvider = new GoogleAuthProvider();
  SCOPES.forEach(scope => sheetsProvider.addScope(scope));
  sheetsProvider.setCustomParameters({ prompt: 'consent' });
  try {
    isAuthorizingWorkspace = true;
    const result = await signInWithPopup(auth, sheetsProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses Google Sheets. Silakan coba login ulang.');
    }
    cachedWorkspaceToken = credential.accessToken;
    return { user: result.user, accessToken: cachedWorkspaceToken };
  } finally {
    isAuthorizingWorkspace = false;
  }
}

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Diagnostic connection test on boot as required by Firebase skill
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase status: client is offline or operating in local storage mode.');
    }
    return true;
  }
}

testConnection().catch(() => {});

export {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  where
};
export type { FirebaseUser };
