// ============================================================================
// log.js — Login / Signup screen logic (Blood Cooler)
// Auth button clicks (#login, #signup) are handled by firbaseScript.js.
// This file handles form toggling, field resets, and logout only.
// No logs panel here — it moved to monitoring.html.
// ============================================================================

let userData = {};

function showSignUp(){
  const loginContainer = document.getElementById('loginContainer');
  const signupContainer = document.getElementById('signupContainer');
  if (loginContainer) loginContainer.style.display = 'none';
  if (signupContainer) signupContainer.style.display = 'block';
}

function showLogin(){
  const loginContainer = document.getElementById('loginContainer');
  const signupContainer = document.getElementById('signupContainer');
  if (loginContainer) loginContainer.style.display = 'block';
  if (signupContainer) signupContainer.style.display = 'none';
}

document.getElementById('resetLogin').addEventListener('click', function(){
  const emailLogin = document.getElementById('emailLogin');
  const passLogIn = document.getElementById('passLogIn');
  if (emailLogin) emailLogin.value = '';
  if (passLogIn) passLogIn.value = '';
});

document.getElementById('resetSignup').addEventListener('click', function(){
  const emailSignUp = document.getElementById('emailSignUp');
  const passSignup = document.getElementById('passSignup');
  const rePassword = document.getElementById('rePassword');
  if (emailSignUp) emailSignUp.value = '';
  if (passSignup) passSignup.value = '';
  if (rePassword) rePassword.value = '';
});

function logout(){
  userData = {};
  const profileContainer = document.getElementById('profileContainer');
  const loginContainer = document.getElementById('loginContainer');
  if (profileContainer) profileContainer.style.display = 'none';
  if (loginContainer) loginContainer.style.display = 'block';
}
