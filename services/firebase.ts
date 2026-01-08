
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  FacebookAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  onAuthStateChanged
} from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyA6Zb52o3fnagDRFKIkIiA5nI9Sknw62uQ",
  authDomain: "automation-1faaf.firebaseapp.com",
  projectId: "automation-1faaf",
  storageBucket: "automation-1faaf.firebasestorage.app",
  messagingSenderId: "904841377799",
  appId: "1:904841377799:web:e6be100133ea8c38ec52a2",
  measurementId: "G-T4S3PMH8HH"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);

// Google Provider
export const googleProvider = new GoogleAuthProvider();

// Facebook Provider Configuration
export const facebookProvider = new FacebookAuthProvider();
facebookProvider.addScope('email');
facebookProvider.addScope('public_profile');
facebookProvider.setCustomParameters({
  'display': 'popup'
});

export { 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  onAuthStateChanged
};
