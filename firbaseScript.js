// Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-app.js";
  import { getAuth, createUserWithEmailAndPassword , signInWithEmailAndPassword , onAuthStateChanged  , updateProfile} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-auth.js";
  
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyA3llpW7Uj5DWBx-VFX2QJ3Hb__t1aOrMU",
    authDomain: "loginformforproject.firebaseapp.com",
    projectId: "loginformforproject",
    storageBucket: "loginformforproject.firebasestorage.app",
    messagingSenderId: "907484557949",
    appId: "1:907484557949:web:d8f4f5476fde7b7033f714"
  };

  // Initialize Firebaseconst app = initializeApp(firebaseConfig);
const app =  initializeApp(firebaseConfig);
  const auth = getAuth(app);

if(app){
    console.log("Firebase Connecting Done");
  }
  else{
        console.log("Firebase Connecting Error");

  }
document.getElementById("signup").addEventListener('click', function() {
    const email = document.getElementById('emailSignUp').value;
    const password = document.getElementById('passSignup').value;
    const rePassword = document.getElementById('rePassword').value;
    //const name = document.getElementById('name').value;
    if (password !== rePassword) {
        alert("كلمات المرور غير متطابقة");
        return;
    }
    console.log(email,password);
  createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // تم إنشاء الحساب بنجاح
            const user = userCredential.user;
            updateProfile(user, { displayName: name}).then(() => {
                alert('تم إنشاء الحساب بنجاح');
            }).catch((error) => {
                console.error("Error updating profile: ", error);
            });
        })
        .catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            if (error.code === 'auth/email-already-in-use') {
                alert("هذا الايميل موجود من قبل، اذهب إلى واجهة تسجيل الدخول واستخدم الـ ID الخاص بك للدخول إلى صفحة العمل.");
            } else {
                console.log(errorCode + ": " + errorMessage);
            }
        });
});

document.getElementById("login").addEventListener('click', function() {
    const email = document.getElementById('emailLogin').value;
    const password = document.getElementById('passLogIn').value;
   
    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // تسجيل الدخول بنجاح
            const user = userCredential.user;
                window.location.href = 'monitoring.html';     
   })
});





  
