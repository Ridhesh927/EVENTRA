import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ email: string; name: string }> {
  const { cert, getApps, initializeApp } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');

  let app = getApps()[0];
  if (!app) {
    const serviceAccountPath =
      process.env.FIREBASE_SERVICE_ACCOUNT_PATH ?? './secrets/firebase-service-account.json';
    const serviceAccount = JSON.parse(
      readFileSync(resolve(process.cwd(), serviceAccountPath), 'utf8')
    );
    app = initializeApp({
      credential: cert(serviceAccount),
    });
  }

  const decoded = await getAuth(app).verifyIdToken(idToken);
  if (!decoded.email) {
    throw new Error('Firebase token missing email');
  }

  return {
    email: decoded.email.toLowerCase(),
    name: decoded.name || decoded.email.split('@')[0] || 'User',
  };
}
