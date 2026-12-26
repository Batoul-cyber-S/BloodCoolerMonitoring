// ============================================================================
// monitoring.js — RTL IoT Dashboard logic (Blood Cooler)
// Keeps existing IDs: tempValue, humidityValue, arduinoButton, logsTable, logsPanel
// localStorage key: bloodcooler_logs (shared with firbaseScript.js)
// ============================================================================

const LOG_KEY = 'bloodcooler_logs';
const ALERT_TEMP = 6.0;   // cooling ON above this
const RESET_TEMP = 5.0;   // cooling OFF at or below this

let relay = false;

/* ---------- localStorage log persistence ---------- */
function getLogs(){
  try{
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch{ return []; }
}
function saveLogs(logs){
  try{ localStorage.setItem(LOG_KEY, JSON.stringify(logs)); }catch{}
}
function appendLog(entry){
  const logs = getLogs();
  logs.push(entry);
  if (logs.length > 500) logs.splice(0, logs.length - 500);
  saveLogs(logs);
  return logs;
}

/* ---------- UI elements (guarded) ---------- */
function el(id){ return document.getElementById(id); }
const $tempValue   = el('tempValue');
const $humidityValue = el('humidityValue');
const $tempCard    = el('tempCard');
const $relayBadge  = el('relayBadge');
const $relayHint   = el('relayHint');
const $lastUpdated = el('lastUpdated');
const $dataSource  = el('dataSourceBadge');
const $thingStatus = el('thingSpeakStatus');
const $toast       = el('toast');
const $errorBanner = el('errorBanner');
const $errorMessage= el('errorMessage');
const $logsPanel   = el('logsPanel');
const $logsBody    = el('logsBody');
const $logsEmpty   = el('logsEmpty');
const $logsLoading = el('logsLoading');
const $viewLogsBtn = el('viewLogsBtn');
const $hideLogsBtn = el('hideLogsBtn');
const $csvExportBtn= el('csvExportBtn');

/* ---------- status badge ---------- */
function setDataSource(msg){
  if ($dataSource) $dataSource.textContent = msg;
}

/* ---------- toast ---------- */
function showToast(msg, kind = 'success'){
  if (!$toast) return;
  $toast.textContent = msg;
  $toast.className = 'toast show';
  setTimeout(()=>{ $toast.classList.remove('show'); }, 3000);
}

/* ---------- error banner ---------- */
function showError(msg){
  if (!$errorBanner || !$errorMessage) return;
  $errorMessage.textContent = msg;
  $errorBanner.classList.remove('hidden');
  $errorBanner.classList.add('visible');
}
function hideError(){
  if (!$errorBanner) return;
  $errorBanner.classList.remove('visible');
  $errorBanner.classList.add('hidden');
}

/* ---------- display + KPI accents ---------- */
function updateRelayBadge(){
  if (!$relayBadge || !$relayHint) return;
  if (relay){
    $relayBadge.textContent = 'يعمل الآن لتخفيض الحرارة';
    $relayBadge.className = 'kpi-badge on';
    $relayBadge.setAttribute('aria-label', 'نظام التبريد يعمل لخفض درجة الحرارة');
    if ($relayHint) $relayHint.textContent = 'النظام يعمل لخفض درجة الحرارة إلى المعدل الآمن';
    if ($relayHint) $relayHint.style.color = 'var(--color-danger-text)';
  } else {
    $relayBadge.textContent = 'متوقف — الحرارة ضمن الحدود الآمنة';
    $relayBadge.className = 'kpi-badge off';
    $relayBadge.setAttribute('aria-label', 'نظام التبريد متوقف، الحرارة ضمن الحدود الآمنة');
    if ($relayHint) $relayHint.textContent = 'لا حاجة للتبريد في الوقت الحالي';
    if ($relayHint) $relayHint.style.color = '';
  }
}

function updateDisplay(temp, humidity){
  if ($tempValue)  $tempValue.textContent  = temp  + '°C';
  if ($humidityValue) $humidityValue.textContent = humidity + '%';

  // temperature alert accent when > 6.0°C
  if ($tempCard){
    if (temp > ALERT_TEMP) $tempCard.classList.add('temp-alert');
    else $tempCard.classList.remove('temp-alert');
  }

  updateRelayBadge();

  const now = new Date().toLocaleString('ar-SA');
  if ($lastUpdated) $lastUpdated.textContent = 'آخر تحديث: ' + now;
}

/* ---------- relay logic ---------- */
function applyRelayLogic(temp){
  const on = temp > ALERT_TEMP;
  const off = temp <= RESET_TEMP;
  if (on) relay = true;
  else if (off) relay = false;
  // between 5.0 and 6.0 °C keep previous state
  updateRelayBadge();
}

/* ---------- add a reading ---------- */
function addReading(temp, humidity, source){
  const entry = {
    id: Date.now().toString(),
    temp: Number(temp.toFixed(1)),
    humidity: Number(humidity.toFixed(1)),
    relay: relay,
    source: source || 'محلي',
    timestamp: new Date().toISOString()
  };
  applyRelayLogic(entry.temp);
  appendLog(entry);
  updateDisplay(entry.temp, entry.humidity);
  renderRecentLogs();
  showToast('تم تسجيل القراءة بنجاح');
  return entry;
}

/* ---------- recent logs preview (latest 5) ---------- */
function renderRecentLogs(){
  const logs = getLogs();
  const latest = logs.slice()
    .sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5);

  // loading -> empty/content transition handled by caller; here just render
  if (!$logsBody || !$logsEmpty || !$logsPanel) return;

  if ($logsLoading) $logsLoading.classList.add('hidden');

  if (!latest.length){
    $logsBody.innerHTML = '';
    if ($logsPanel) $logsPanel.classList.add('hidden');
    $logsEmpty.classList.remove('hidden');
    return;
  }

  $logsEmpty.classList.add('hidden');
  $logsBody.innerHTML = '';
  latest.forEach(function(e){
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + new Date(e.timestamp).toLocaleString('ar-SA') + '</td>' +
      '<td>' + e.temp + '°C</td>' +
      '<td>' + e.humidity + '%</td>' +
      '<td>' + (e.relay ? 'يعمل الآن لتخفيض الحرارة' : 'متوقف — ضمن الحدود الآمنة') + '</td>';
    $logsBody.appendChild(tr);
  });
}

/* ---------- data source badge ---------- */
function setDataSourceBadge(msg){ setDataSource(msg); }

/* ---------- simulation buttons ---------- */
function normalReading(){
  const temp = (2 + Math.random() * 3).toFixed(1);   // 2.0 - 5.0 °C (relay OFF)
  const humidity = (40 + Math.random() * 30).toFixed(1);
  addReading(Number(temp), Number(humidity), 'محاكاة');
  setDataSourceBadge('الوضع: محاكاة محلية');
  hideError();
}
function heatSpike(){
  const temp = (6.0 + Math.random() * 5).toFixed(1);   // > 6.0 °C (relay ON)
  const humidity = (30 + Math.random() * 30).toFixed(1);
  addReading(Number(temp), Number(humidity), 'محاكاة');
  setDataSourceBadge('الوضع: محاكاة محلية');
  hideError();
}
function resetReadings(){
  relay = false;
  updateDisplay('--°C', '--%');
  setDataSourceBadge('الوضع: محاكاة محلية');
  hideError();
  showToast('تم إعادة الضبط إلى الحالة الأولية');
}

/* ---------- manual arduino button (toggle relay) ---------- */
/* ---------- ThingSpeak read-only fetch (channel 2946619, no write key) ---------- */
async function fetchThingSpeak(){
  hideError();
  const url = 'https://api.thingspeak.com/channels/2946619/feeds/last.json';

  // Loading state
  if ($thingStatus){
    $thingStatus.textContent = 'جاري الإحضار من ThingSpeak…';
    $thingStatus.style.color = 'var(--color-accent)';
  }
  const btn = el('btnThingSpeak');
  if (btn){ btn.disabled = true; btn.classList.add('loading'); }

  try{
    const res = await fetch(url, { mode: 'cors', cache: 'no-store' });
    if (!res.ok) throw new Error('استجابة غير ناجحة من الخادم');
    const data = await res.json();
    const temp = parseFloat(data.field1);
    const hum = parseFloat(data.field2);
    if (isNaN(temp) || isNaN(hum)) throw new Error('بيانات غير صالحة');

    addReading(temp, hum, 'ThingSpeak');
    setDataSourceBadge('الوضع: ThingSpeak');
    if ($thingStatus){
      $thingStatus.textContent = 'تم جلب القراءة من ThingSpeak بنجاح';
      $thingStatus.style.color = 'var(--color-success-text)';
    }
    showToast('تم جلب القراءة من ThingSpeak');
  }catch(err){
    // Error state -> friendly message + fallback to local simulation
    console.warn('ThingSpeak read skipped:', err.message);
    if ($thingStatus){
      $thingStatus.textContent = 'ThingSpeak غير متاح أو خاص — باستخدام المحاكاة المحلية';
      $thingStatus.style.color = 'var(--color-danger-text)';
    }
    showError('تعذر جلب البيانات من ThingSpeak. سنستخدم المحاكاة المحلية بدلاً من ذلك.');
    showToast('تم العودة إلى المحاكاة المحلية', 'info');
  }finally{
    if (btn){ btn.disabled = false; btn.classList.remove('loading'); }
  }
}

/* ---------- CSV export ---------- */
function exportCSV(){
  const logs = getLogs();
  if (!logs || !logs.length){
    showToast('لا توجد سجلات للتصدير بعد', 'info');
    return;
  }
  const header = 'الوقت,درجة الحرارة,الرطوبة,الحالة,المصدر\n';
  const rows = logs.map(function(e){
    return new Date(e.timestamp).toISOString() + ',' + e.temp + ',' + e.humidity + ',' + (e.relay ? 'تشغيل' : 'إيقاف') + ',' + (e.source || 'محلي');
  }).join('\n');

  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bloodcooler_logs.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('تم تصدير ملف CSV بنجاح');
}

/* ---------- logs panel toggle ---------- */
function toggleLogsPanel(){
  if (!$logsPanel) return;
  const showing = !$logsPanel.classList.contains('hidden');
  if (showing){
    $logsPanel.classList.add('hidden');
  } else {
    $logsPanel.classList.remove('hidden');
    renderRecentLogs();
  }
}

/* ---------- init ---------- */
function init(){
  // Arduino toggle button
  const $arduino = el('arduinoButton');
  if ($arduino){
    $arduino.addEventListener('click', function(){
      relay = !relay;
      updateRelayBadge();
      showToast(relay ? 'تم إرسال أمر التشغيل للأردوينو' : 'تم إرسال أمر الإيقاف للأردوينو');
      $arduino.textContent = relay ? 'المرحل: تشغيل (يدوي)' : 'إرسال أمر للأردوينو';
    });
  }

  // Logs panel controls
  if ($viewLogsBtn){
    $viewLogsBtn.addEventListener('click', function(){
      toggleLogsPanel();
      $viewLogsBtn.textContent = $logsPanel.classList.contains('hidden')
        ? 'عرض سجلات البراد'
        : 'إخفاء سجلات البراد';
    });
  }
  if ($hideLogsBtn){
    $hideLogsBtn.addEventListener('click', function(){
      $logsPanel.classList.add('hidden');
      if ($viewLogsBtn) $viewLogsBtn.textContent = 'عرض سجلات البراد';
    });
  }
  if ($csvExportBtn){
    $csvExportBtn.addEventListener('click', exportCSV);
  }

  // Initial render
  updateDisplay('--°C', '--%');
  renderRecentLogs();
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
