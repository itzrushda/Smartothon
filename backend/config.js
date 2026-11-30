const { cert, getApps, initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const connectDB = () => {

  if (getApps().length === 0) {

    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT
    );

    // Fix private key formatting for Render
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');

    initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID
    });

  }

  return getFirestore();
};

module.exports = connectDB;