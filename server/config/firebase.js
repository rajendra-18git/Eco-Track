import admin from 'firebase-admin';
import dotenv from 'dotenv';
dotenv.config();

let app;
let isMock = false;

const isPlaceholder = (val) => {
  return !val || val === '' || val.includes('YOUR_') || val.includes('your_');
};

// Check if Firebase service account credentials are provided.
// If provided, we initialize Firebase Admin.
// Otherwise, we gracefully fallback to mock mode for testing/preview.
if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY && !isPlaceholder(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    app = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log("Firebase Admin initialized via Service Account Key.");
  } catch (err) {
    console.error("Error parsing FIREBASE_SERVICE_ACCOUNT_KEY. Falling back.", err);
    isMock = true;
  }
} else if (process.env.FIREBASE_PROJECT_ID && !isPlaceholder(process.env.FIREBASE_PROJECT_ID)) {
  try {
    // This allows default credential discovery or basic initialization
    app = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID
    });
    console.log(`Firebase Admin initialized with Project ID: ${process.env.FIREBASE_PROJECT_ID}`);
  } catch (err) {
    console.warn("Firebase Admin standard initialization failed. Falling back to MOCK mode.", err.message);
    isMock = true;
  }
} else {
  console.warn("⚠️ Firebase configuration environment variables are missing or placeholders. Express Server is running in Auth MOCK Mode for development/preview.");
  isMock = true;
}

export const db = isMock ? null : admin.firestore();
export const auth = isMock ? null : admin.auth();
export const firebaseAdmin = admin;
export { isMock };
