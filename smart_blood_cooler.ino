
#include <DHT.h>


// بيانات شبكة Wi-Fi
const char* WIFI_SSID     = "WIFI_SSID";
const char* WIFI_PASSWORD = "PASSWORD";

// مفتاح الكتابة لقناة ThingSpeak رقم 2946619
// ⚠️ تحذير: لا ترفع هذا المفتاح الحقيقي إلى GitHub أو أي مستودع عام.
const char* WRITE_API_KEY = "WRITE_API_KEY";
const unsigned long CHANNEL_ID = 2946619;


#ifdef ARDUINO_ARCH_ESP8266
  #ifndef BOARD_ESP32
    #define BOARD_ESP8266
  #endif
#elif defined(ARDUINO_ARCH_ESP32)
  #define BOARD_ESP32
#endif

#ifdef BOARD_ESP8266
  #include <ESP8266WiFi.h>
  #include <ESP8266HTTPClient.h>
  const int DHT_PIN    = D4;   // GPIO2
  const int RELAY_PIN  = D5;   // GPIO14
  const int BUZZER_PIN = D6;   // GPIO12
  const int LED_PIN    = D7;   // GPIO13
#else
  #include <WiFi.h>
  #include <HTTPClient.h>
  const int DHT_PIN    = 4;    // GPIO4
  const int RELAY_PIN  = 5;    // GPIO5
  const int BUZZER_PIN = 18;   // GPIO18
  const int LED_PIN    = 19;   // GPIO19
#endif

// إعدادات الحساس
#define DHT_TYPE DHT22   // يمكن تغييرها إلى DHT11 إذا كنت تستخدم DHT11

// الحدود الحرارية (درجة مئوية)
const float TEMP_MAX       = 6.0;   // تشغيل التبريد إذا زادت درجة الحرارة عن هذه القيمة
const float TEMP_MIN       = 4.0;   // إيقاف التبريد عند أو أقل من هذه القيمة (Hysteresis)
const float TEMP_ALERT_LOW = 2.0;   // تنبيه إذا انخفضت درجة الحرارة عن هذه القيمة
const float TEMP_ALERT_HIGH= 6.0;   // تنبيه إذا زادت درجة الحرارة عن هذه القيمة

// الفترات الزمنية (بالميلي ثانية)
const unsigned long READ_INTERVAL_MS        = 15000;   // قراءة الحساس كل 15 ثانية
const unsigned long THINGSPEAK_INTERVAL_MS  = 15000;   // إرسال ل ThingSpeak كل 15 ثانية (حد-tier المجاني)
const unsigned long WIFI_RETRY_INTERVAL_MS  = 10000;   // إعادة محاولة Wi-Fi كل 10 ثوانٍ

// ==================== متغيرات الحالة (State Variables) ====================
DHT dht(DHT_PIN, DHT_TYPE);

bool coolerState = false;   // false = OFF, true = ON
bool alertState  = false;   // false = Normal, true = Alert

unsigned long lastReadTime     = 0;
unsigned long lastSendTime     = 0;
unsigned long lastWifiRetryTime = 0;

float temperature = NAN;
float humidity    = NAN;


/**
 * الاتصال بشبكة Wi-Fi (يستدعى في الإعداد وعند الحاجة لإعادة الاتصال).
 */
void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("الاتصال بشبكة Wi-Fi");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nتم الاتصال بشبكة Wi-Fi بنجاح!");
    Serial.print("عنوان IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nفشل الاتصال بشبكة Wi-Fi، سيتم إعادة المحاولة لاحقًا.");
  }
}


void checkWiFi() {
  if (WiFi.status() != WL_CONNECTED) {
    unsigned long now = millis();
    if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
      lastWifiRetryTime = now;
      Serial.println("انقطع اتصال Wi-Fi، جاري إعادة الاتصال...");
      connectWiFi();
    }
  }
}

/**
 * قراءة درجة الحرارة والرطوبة من حساس DHT.
 */
void readSensor() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  if (isnan(t) || isnan(h)) {
    Serial.println("فشل في قراءة حساس DHT! تأكد من التوصيل ونوع الحساس.");
    return;
  }

  temperature = t;
  humidity = h;
}

/**
 * التشغيـل: إذا temp > 6°C.
 * الإيقاف: إذا temp <= 4°C.
 */
void updateCoolingLogic() {
  if (isnan(temperature)) return;

  if (temperature > TEMP_MAX && !coolerState) {
    coolerState = true;
    digitalWrite(RELAY_PIN, HIGH);   // افتراض: المرحل ينشط عند مستوى عالي (HIGH)
    Serial.println("الحرارة مرتفعة (> 6°C) -> تشغيل وحدة التبريد");
  } else if (temperature <= TEMP_MIN && coolerState) {
    coolerState = false;
    digitalWrite(RELAY_PIN, LOW);    // إيقاف المرحل
    Serial.println("الحرارة وصلت للحد الآمن (<= 4°C) -> إيقاف وحدة التبريد");
  }
}

/**
 * منطق التنبيه الصوتي/الضوئي عند خروج درجة الحرارة عن المدى الآمن (2°C – 6°C).
 */
void updateAlertLogic() {
  if (isnan(temperature)) return;

  bool newAlert = (temperature > TEMP_ALERT_HIGH) || (temperature < TEMP_ALERT_LOW);
  if (newAlert != alertState) {
    alertState = newAlert;
    if (alertState) {
      digitalWrite(BUZZER_PIN, HIGH);
      digitalWrite(LED_PIN, HIGH);
      Serial.println("تنبيه! درجة الحرارة خارج المدى الآمن (2°C – 6°C).");
    } else {
      digitalWrite(BUZZER_PIN, LOW);
      digitalWrite(LED_PIN, LOW);
      Serial.println("العودة إلى الوضع الطبيعي.");
    }
  }
}

/**
 * طباعة حالة النظام والقراءات بشكل منسق في Serial Monitor لتسهيل الاختبار.
 */
void printStatus() {
  Serial.println("----------------------------------------");
  Serial.print("درجة الحرارة: ");
  Serial.print(temperature);
  Serial.println(" °C");
  Serial.print("الرطوبة: ");
  Serial.print(humidity);
  Serial.println(" %");
  Serial.print("حالة التبريد: ");
  Serial.println(coolerState ? "تشغيل (ON)" : "إيقاف (OFF)");
  Serial.print("حالة التنبيه: ");
  Serial.println(alertState ? "تنبيه (ALERT)" : "عادي (NORMAL)");
  Serial.print("الواي فاي: ");
  Serial.println(WiFi.status() == WL_CONNECTED ? "متصل" : "غير متصل");
  Serial.println("----------------------------------------");
}

/**
 * إرسال القراءات إلى قناة ThingSpeak رقم 2946619 عبر HTTP POST.
 * الحقول: field1=درجة الحرارة, field2=الرطوبة, field3=حالة التبريد, field4=حالة التنبيه.
 */
bool sendToThingSpeak() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("لا يمكن الإرسال: Wi-Fi غير متصل.");
    return false;
  }

  if (String(WRITE_API_KEY).startsWith("YOUR_")) {
    Serial.println("تنبيه: يرجى استبدال YOUR_WRITE_API_KEY بالمفتاح الحقيقي من ThingSpeak.");
    return false;
  }

  WiFiClient client;
  HTTPClient http;

  String url = "http://api.thingspeak.com/update";
  http.begin(client, url);
  http.addHeader("Content-Type", "application/x-www-form-urlencoded");

  String postData = "api_key=" + String(WRITE_API_KEY) +
                    "&field1=" + String(temperature, 2) +
                    "&field2=" + String(humidity, 2) +
                    "&field3=" + String(coolerState ? 1 : 0) +
                    "&field4=" + String(alertState ? 1 : 0);

  int httpCode = http.POST(postData);
  bool success = false;

  if (httpCode == 200) {
    Serial.println("تم إرسال البيانات إلى ThingSpeak بنجاح.");
    success = true;
  } else {
    Serial.print("فشل الإرسال، رمز الاستجابة HTTP: ");
    Serial.println(httpCode);
  }

  http.end();
  return success;
}

// ==================== الإعداد والحلقة الرئيسية ====================

void setup() {
  Serial.begin(115200);
  Serial.println("بدء نظام براد الدم الذكي...");

  // إعداد المخارج
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(LED_PIN, LOW);

  // تهيئة الحساس
  dht.begin();

  // الاتصال بالواي فاي
  connectWiFi();

  // قراءة أولية فورية ومنطق أولي
  readSensor();
  updateCoolingLogic();
  updateAlertLogic();
  printStatus();

  lastReadTime     = millis();
  lastSendTime     = millis();
  lastWifiRetryTime = millis();
}

void loop() {
  unsigned long now = millis();

  // التأكد من اتصال Wi-Fi (إعادة التلقائية عند الانقطاع)
  checkWiFi();

  // قراءة الحساس وتحديث المنطق كل 15 ثانية
  if (now - lastReadTime >= READ_INTERVAL_MS) {
    lastReadTime = now;
    readSensor();
    updateCoolingLogic();
    updateAlertLogic();
    printStatus();
  }

  // إرسال البيانات إلى ThingSpeak كل 15 ثانية
  if (now - lastSendTime >= THINGSPEAK_INTERVAL_MS) {
    lastSendTime = now;
    sendToThingSpeak();
  }

}
