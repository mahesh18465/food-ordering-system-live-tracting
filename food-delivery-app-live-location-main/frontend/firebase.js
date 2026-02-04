// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey:import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "food-express-db500.firebaseapp.com",
  projectId: "food-express-db500",
  storageBucket: "food-express-db500.firebasestorage.app",
  messagingSenderId: "610158996830",
  appId: "1:610158996830:web:5760cb8173facc2f2433cf"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth=getAuth(app)
export {app,auth}