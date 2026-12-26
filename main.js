// تحديد الوقت بالمللي ثانية
const displayTime = 6000; // 5 ثواني

// الانتقال إلى واجهة أخرى بعد 5 ثواني
setTimeout(() => {
    window.location.href = 'log.html'; // استبدل new-page.html باسم الصفحة الجديدة التي تريد الانتقال إليها
}, displayTime);
