// متغير لتخزين بيانات المستخدم
let userData = {};

function showSignUp() {
    document.getElementById('loginContainer').style.display = 'none';
    document.getElementById('signupContainer').style.display = 'block';
}

function showLogin() {
    document.getElementById('loginContainer').style.display = 'block';
    document.getElementById('signupContainer').style.display = 'none';
}
document.getElementById('resetLogin').addEventListener('click', () => {
    document.getElementById('emailLogin').value = '';
    document.getElementById('passLogIn').value = '';
  });
   document.getElementById('resetSignup').addEventListener('click', () => {
    document.getElementById('emailSignUp').value = '';
    document.getElementById('passSignup').value = '';
    document.getElementById('rePassword').value = '';
  });

/*function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (email && password) {
        // هنا يمكنك التحقق من البيانات مع قاعدة بيانات
        userData = { name: 'مستخدم', email: email };
        document.getElementById('userName').innerText = userData.name;
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('profileContainer').style.display = 'block';
    } else {
        alert('يرجى ملء جميع الحقول');
    }
}*/

/*function signUp() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('pass').value;
    const rePassword = document.getElementById('rePassword').value;

    if (name && email && password && rePassword) {
        if (password === rePassword) {
            userData = { name: name, email: email };
            document.getElementById('userName').innerText = userData.name;
            alert('تم التسجيل بنجاح');
            showLogin();
        } else {
            alert('كلمات المرور غير متطابقة');
        }
    } else {
        alert('يرجى ملء جميع الحقول');
    }
}*/

function logout() {
    userData = {};
    document.getElementById('profileContainer').style.display = 'none';
    document.getElementById('loginContainer').style.display = 'block';
}