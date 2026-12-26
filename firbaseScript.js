/* ⚠️ SECURITY: The Firebase config below contains a hardcoded API key.
   Rotate / restrict this key in the Firebase Console before pushing to GitHub. */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA3llpW7Uj5DWBx-VFX2QJ3Hb__t1aOrMU",
  authDomain: "loginformforproject.firebaseapp.com",
  projectId: "loginformforproject",
  storageBucket: "loginformforproject.firebasestorage.app",
  messagingSenderId: "907484557949",
  appId: "1:907484557949:web:d8f4f5476fde7b7033f714"
};

let app;
try {
  app = initializeApp(firebaseConfig);
  console.log("Firebase Connecting Done");
} catch (e) {
  console.warn("Firebase init skipped:", e.message);
}
const auth = app ? getAuth(app) : null;

/* ---------- shared localStorage log helpers (used by monitoring.js / log.js) ---------- */
const LOG_KEY = 'bloodcooler_logs';
window.getStoredLogs = function(){
  try{ const raw = localStorage.getItem(LOG_KEY); return raw ? JSON.parse(raw) : []; }catch{ return []; }
};
window.appendStoredLog = function(entry){
  try{
    const logs = window.getStoredLogs();
    logs.push(entry);
    if (logs.length > 500) logs.splice(0, logs.length - 500);
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
  }catch{}
};
window.clearStoredLogs = function(){
  try{ localStorage.removeItem(LOG_KEY); }catch{}
};

/* Firebase log read stub. Wire to Realtime DB/Firestore when a real backend exists.
   It throws on purpose so callers fall back to localStorage and show no console
   errors when Firebase is unreachable or not configured. */
window.fetchLogsFromFirebase = async function(){
  throw new Error('Firebase logs backend not wired');
};

/* ---------- Auth (only where the relevant form elements exist) ---------- */
const signupEl = document.getElementById('signup');
if (signupEl) {
  signupEl.addEventListener('click', function(){
    const email = document.getElementById('emailSignUp').value.trim().toLowerCase();
    const password = document.getElementById('passSignup').value;
    const rePassword = document.getElementById('rePassword').value;
    if (password !== rePassword) { alert("كلمات المرور غير متطابقة"); return; }
    if (!auth) { alert("Firebase غير متاح"); return; }
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        return updateProfile(user, { displayName: email }).then(() => user);
      })
      .then(() => { alert('تم إنشاء الحساب بنجاح'); })
      .catch((error) => {
        if (error.code === 'auth/email-already-in-use') {
          alert("هذا البريد الإلكتروني مسجل مسبقًا. يرجى تسجيل الدخول بدلاً من ذلك.");
        } else if (error.code === 'auth/invalid-email') {
          alert("صيغة البريد الإلكتروني غير صحيحة. يرجى إدخال بريد إلكتروني صحيح.");
        } else if (error.code === 'auth/unauthorized-domain') {
          alert("نطاق البريد الإلكتروني غير مصرح به. يرجى استخدام نطاق بريد إلكتروني صالح.");
        } else {
          console.error(error.code + ": " + error.message);
          alert("فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.");
        }
      });
  });
}

const loginEl = document.getElementById('login');
if (loginEl) {
  loginEl.addEventListener('click', function(){
    const email = document.getElementById('emailLogin').value.trim().toLowerCase();
    const password = document.getElementById('passLogIn').value;
    if (!auth) { alert("Firebase غير متاح"); return; }
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        window.location.href = 'monitoring.html';
      })
      .catch((error) => {
        if (error.code === 'auth/invalid-email') {
          alert("صيغة البريد الإلكتروني غير صحيحة. يرجى إدخال بريد إلكتروني صحيح.");
        } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
          alert("البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى التحقق والمحاولة مرة أخرى.");
        } else if (error.code === 'auth/unauthorized-domain') {
          alert("نطاق البريد الإلكتروني غير مصرح به. يرجى استخدام نطاق بريد إلكتروني صالح.");
        } else {
          console.error(error.code + ": " + error.message);
          alert("فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.");
        }
      });
  });
}
