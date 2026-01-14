import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDr3Ng-n198lJCWH3Skv-Tfa8k_XehjHtc",
  authDomain: "sharp-oxygen-464306-p0.firebaseapp.com",
  projectId: "sharp-oxygen-464306-p0",
  storageBucket: "sharp-oxygen-464306-p0.firebasestorage.app",
  messagingSenderId: "245675195131",
  appId: "1:245675195131:web:3082f0efce742121e68e5e"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
