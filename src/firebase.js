
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD6aAgUPmExSwWi9gsLvrilYl01B6d8Jhk",
  authDomain: "rt-learnix.firebaseapp.com",
  projectId: "rt-learnix",
  storageBucket: "rt-learnix.firebasestorage.app",
  messagingSenderId: "720315993656",
  appId: "1:720315993656:web:05206080a829332f1ea0cd"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const anonymousSignIn = () =>
  signInAnonymously(auth);
