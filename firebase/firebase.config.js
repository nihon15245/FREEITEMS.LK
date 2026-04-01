import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDfulFrpsY4yate3xAirQRjZ-Df0efukU8",
  authDomain: "freeitems-lk.firebaseapp.com",
  projectId: "freeitems-lk",
  storageBucket: "freeitems-lk.firebasestorage.app",
  messagingSenderId: "758198165469",
  appId: "1:758198165469:web:7a54ee2097a3f319ab2034",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage };
