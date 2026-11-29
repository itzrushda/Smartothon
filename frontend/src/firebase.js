// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDn687NANGKJSCV69ln90VVpcH0_wO6mCg",
  authDomain: "smart-o-thon-1d0dd.firebaseapp.com",
  databaseURL: "https://smart-o-thon-1d0dd-default-rtdb.firebaseio.com",
  projectId: "smart-o-thon-1d0dd",
  storageBucket: "smart-o-thon-1d0dd.firebasestorage.app",
  messagingSenderId: "307121745236",
  appId: "1:307121745236:web:88a799054676cac5f92cc1",
  measurementId: "G-XFHXNJZS08"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);