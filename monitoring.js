
// دالة لمحاكاة جلب البيانات من مصدر خارجي
function fetchWeatherData() {
    // هنا تضع كود API الحقيقي، أنا أضع بيانات وهمية كمثال
    const temperature = (20 + Math.random() * 10).toFixed(1);
    const humidity = (50 + Math.random() * 20).toFixed(1);
  
    document.getElementById('temperature').textContent = temperature;
    document.getElementById('humidity').textContent = humidity;
  }
  
  // حدث التحديث والفعل عند الضغط
  document.getElementById('refreshBtn').addEventListener('click', fetchWeatherData);
  
  // زر لزيارة موقع خارجي
  document.getElementById('openLinkBtn').addEventListener('click', function() {
    window.open('https://example.com', '_blank'); // استبدل هذا الرابط بالموقع الذي تريد ربطه
  });
  
  // تلقائياً، عند تحميل الصفحة
  window.onload = fetchWeatherData;