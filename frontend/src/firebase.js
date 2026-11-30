import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: 'AIzaSyBl9CsFB-OZUpdxLtNTx6DZs940J3Pdx3s',
  authDomain: 'smart-o-thon-sndt.firebaseapp.com',
  projectId: 'smart-o-thon-sndt',
  storageBucket: 'smart-o-thon-sndt.firebasestorage.app',
  messagingSenderId: '438817889928',
  appId: '1:438817889928:web:ca92361b3e6f4aa335c93d',
  measurementId: 'G-FXGW1WCJEW',
};

const app = initializeApp(firebaseConfig);
getAnalytics(app);

export { app };