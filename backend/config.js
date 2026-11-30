const { applicationDefault, cert, getApps, initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const connectDB = () => {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'smart-o-thon-1d0dd';

  if (getApps().length === 0) {
    const options = { projectId };
    if (!process.env.FIRESTORE_EMULATOR_HOST) {
      options.credential = process.env.FIREBASE_SERVICE_ACCOUNT
        ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
        : applicationDefault();
    }
    initializeApp(options);
  }

  return getFirestore();
};

module.exports = connectDB;