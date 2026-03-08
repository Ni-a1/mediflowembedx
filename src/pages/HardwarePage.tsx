import React from 'react';
import { Cpu, Wifi, Volume2, Lightbulb, ArrowLeft, Copy, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';

const FIRMWARE_CODE = `/*
 * Drip Detector - ESP32 IV Monitoring Device Firmware
 * 
 * Hardware:
 *   - ESP32 DevKit V1
 *   - HC-SR04 Ultrasonic Sensor
 *   - Active Buzzer
 *   - Status LED (RGB or single-color)
 * 
 * Wiring:
 *   HC-SR04 TRIG  → GPIO 5
 *   HC-SR04 ECHO  → GPIO 18
 *   Buzzer        → GPIO 19
 *   LED Green     → GPIO 21
 *   LED Red       → GPIO 22
 *   LED Yellow    → GPIO 23
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ===== CONFIGURATION =====
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL    = "https://your-dashboard-url.com/api/device-data";

// Device identification
const char* PATIENT_ID    = "P-1001";
const char* PATIENT_NAME  = "Maria Santos";
const char* WARD          = "ICU";
const char* BED_NUMBER    = "1A";
const char* DEVICE_ID     = "DD-2001";

// Pin definitions
#define TRIG_PIN     5
#define ECHO_PIN     18
#define BUZZER_PIN   19
#define LED_GREEN    21
#define LED_RED      22
#define LED_YELLOW   23

// Sensor calibration (in cm)
#define BOTTLE_EMPTY_DISTANCE  25.0   // Distance when bottle is empty
#define BOTTLE_FULL_DISTANCE   3.0    // Distance when bottle is full

// Thresholds
#define WARNING_LEVEL    35.0   // Below this = warning
#define CRITICAL_LEVEL   15.0   // Below this = critical

// Timing
#define MEASURE_INTERVAL  5000   // Measure every 5 seconds
#define SEND_INTERVAL     10000  // Send data every 10 seconds
#define BUZZER_INTERVAL   2000   // Buzzer beep interval in critical

// ===== GLOBAL VARIABLES =====
float currentDistance = 0;
float fluidLevel = 100;
String currentStatus = "stable";
unsigned long lastMeasure = 0;
unsigned long lastSend = 0;
unsigned long lastBuzzer = 0;
bool buzzerState = false;
float batteryLevel = 100.0; // Simulated

void setup() {
  Serial.begin(115200);
  Serial.println("\\n=== Drip Detector Starting ===");
  
  // Pin setup
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(LED_YELLOW, OUTPUT);
  
  // Initial LED test
  digitalWrite(LED_GREEN, HIGH);
  delay(300);
  digitalWrite(LED_GREEN, LOW);
  digitalWrite(LED_YELLOW, HIGH);
  delay(300);
  digitalWrite(LED_YELLOW, LOW);
  digitalWrite(LED_RED, HIGH);
  delay(300);
  digitalWrite(LED_RED, LOW);
  
  // Connect to WiFi
  connectWiFi();
  
  Serial.println("=== Drip Detector Ready ===\\n");
}

void loop() {
  unsigned long now = millis();
  
  // Measure fluid level
  if (now - lastMeasure >= MEASURE_INTERVAL) {
    lastMeasure = now;
    measureFluidLevel();
    updateStatusIndicators();
    
    // Simulate battery drain
    batteryLevel = max(5.0f, batteryLevel - 0.01f);
  }
  
  // Send data to server
  if (now - lastSend >= SEND_INTERVAL) {
    lastSend = now;
    sendData();
  }
  
  // Handle critical buzzer
  if (currentStatus == "critical" && now - lastBuzzer >= BUZZER_INTERVAL) {
    lastBuzzer = now;
    buzzerState = !buzzerState;
    digitalWrite(BUZZER_PIN, buzzerState ? HIGH : LOW);
  } else if (currentStatus != "critical") {
    digitalWrite(BUZZER_PIN, LOW);
    buzzerState = false;
  }
}

// ===== SENSOR FUNCTIONS =====

float measureDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout
  if (duration == 0) return -1; // No echo received
  
  float distance = (duration * 0.0343) / 2.0;
  return distance;
}

void measureFluidLevel() {
  // Take multiple readings and average
  float total = 0;
  int validReadings = 0;
  
  for (int i = 0; i < 5; i++) {
    float d = measureDistance();
    if (d > 0 && d < 50) { // Valid range
      total += d;
      validReadings++;
    }
    delay(50);
  }
  
  if (validReadings > 0) {
    currentDistance = total / validReadings;
    
    // Convert distance to fluid level percentage
    // When full: distance is small (close to sensor)
    // When empty: distance is large (far from sensor)
    fluidLevel = mapFloat(currentDistance, 
                          BOTTLE_FULL_DISTANCE, 
                          BOTTLE_EMPTY_DISTANCE, 
                          100.0, 0.0);
    fluidLevel = constrain(fluidLevel, 0.0, 100.0);
    
    // Determine status
    if (fluidLevel <= CRITICAL_LEVEL) {
      currentStatus = "critical";
    } else if (fluidLevel <= WARNING_LEVEL) {
      currentStatus = "warning";
    } else {
      currentStatus = "stable";
    }
    
    Serial.printf("Distance: %.1f cm | Level: %.1f%% | Status: %s\\n",
                  currentDistance, fluidLevel, currentStatus.c_str());
  }
}

float mapFloat(float x, float in_min, float in_max, float out_min, float out_max) {
  return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
}

// ===== LED & BUZZER =====

void updateStatusIndicators() {
  // Turn off all LEDs
  digitalWrite(LED_GREEN, LOW);
  digitalWrite(LED_YELLOW, LOW);
  digitalWrite(LED_RED, LOW);
  
  if (currentStatus == "stable") {
    digitalWrite(LED_GREEN, HIGH);
  } else if (currentStatus == "warning") {
    digitalWrite(LED_YELLOW, HIGH);
  } else if (currentStatus == "critical") {
    digitalWrite(LED_RED, HIGH);
  }
}

// ===== WIFI =====

void connectWiFi() {
  Serial.printf("Connecting to %s", WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\\nConnected! IP: %s\\n", WiFi.localIP().toString().c_str());
    // Flash green LED to indicate connection
    for (int i = 0; i < 3; i++) {
      digitalWrite(LED_GREEN, HIGH);
      delay(200);
      digitalWrite(LED_GREEN, LOW);
      delay(200);
    }
  } else {
    Serial.println("\\nWiFi connection failed!");
    // Flash red LED to indicate failure
    for (int i = 0; i < 5; i++) {
      digitalWrite(LED_RED, HIGH);
      delay(100);
      digitalWrite(LED_RED, LOW);
      delay(100);
    }
  }
}

// ===== DATA TRANSMISSION =====

void sendData() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected. Reconnecting...");
    connectWiFi();
    return;
  }
  
  // Build JSON payload
  StaticJsonDocument<512> doc;
  doc["patient_id"]   = PATIENT_ID;
  doc["patient_name"] = PATIENT_NAME;
  doc["ward"]         = WARD;
  doc["bed_number"]   = BED_NUMBER;
  doc["device_id"]    = DEVICE_ID;
  doc["distance"]     = round(currentDistance * 10) / 10.0;
  doc["fluid_level"]  = round(fluidLevel * 10) / 10.0;
  doc["status"]       = currentStatus;
  doc["battery"]      = round(batteryLevel * 10) / 10.0;
  doc["timestamp"]    = millis();
  
  String payload;
  serializeJson(doc, payload);
  
  // Send HTTP POST
  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  
  int httpCode = http.POST(payload);
  
  if (httpCode > 0) {
    Serial.printf("Data sent. Response: %d\\n", httpCode);
  } else {
    Serial.printf("Send failed: %s\\n", http.errorToString(httpCode).c_str());
  }
  
  http.end();
}`;

const WIRING_DIAGRAM = `
┌──────────────┐         ┌──────────────┐
│   HC-SR04    │         │    ESP32     │
│              │         │              │
│  VCC ────────┼────────►│  5V          │
│  GND ────────┼────────►│  GND         │
│  TRIG ───────┼────────►│  GPIO 5      │
│  ECHO ───────┼────────►│  GPIO 18     │
└──────────────┘         │              │
                         │  GPIO 19 ────┼──► Buzzer (+)
┌──────────────┐         │  GPIO 21 ────┼──► Green LED (via 220Ω)
│    LEDs      │         │  GPIO 22 ────┼──► Red LED (via 220Ω)
│  (with 220Ω  │         │  GPIO 23 ────┼──► Yellow LED (via 220Ω)
│   resistors) │         │              │
└──────────────┘         └──────────────┘
`;

const CodeBlock: React.FC<{ code: string; title: string }> = ({ code, title }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-muted border-b border-border">
        <span className="text-xs font-mono text-muted-foreground">{title}</span>
        <button onClick={copy} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
          {copied ? <Check className="w-3.5 h-3.5 text-stable" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs font-mono text-foreground bg-card leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const HardwarePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto py-8 px-4 lg:px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Cpu className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Hardware Setup Guide</h1>
            <p className="text-sm text-muted-foreground">ESP32 + Arduino IDE integration for IV monitoring devices</p>
          </div>
        </div>

        <div className="space-y-8">
          {/* Components List */}
          <section className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Required Components</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: Cpu, name: 'ESP32 DevKit V1', desc: 'Main microcontroller with built-in WiFi' },
                { icon: Wifi, name: 'HC-SR04 Ultrasonic Sensor', desc: 'Measures distance to liquid surface' },
                { icon: Volume2, name: 'Active Buzzer', desc: 'Audible alert for critical levels' },
                { icon: Lightbulb, name: '3x LEDs + 220Ω Resistors', desc: 'Green, Yellow, Red status indicators' },
              ].map(c => (
                <div key={c.name} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <c.icon className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Steps */}
          <section className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Setup Steps</h2>
            <ol className="space-y-4">
              {[
                { title: 'Install Arduino IDE', desc: 'Download from arduino.cc. Open Preferences → Additional Board Manager URLs → add: https://dl.espressif.com/dl/package_esp32_index.json' },
                { title: 'Install ESP32 Board', desc: 'Tools → Board → Board Manager → search "esp32" → Install "ESP32 by Espressif Systems"' },
                { title: 'Install Libraries', desc: 'Sketch → Include Library → Manage Libraries → Install: "ArduinoJson" by Benoit Blanchon, "WiFi" (built-in), "HTTPClient" (built-in)' },
                { title: 'Wire Components', desc: 'Connect HC-SR04 and LEDs to ESP32 following the wiring diagram below' },
                { title: 'Upload Firmware', desc: 'Copy the firmware code below, update WiFi credentials and server URL, select "ESP32 Dev Module" as board, and upload' },
                { title: 'Mount Sensor', desc: 'Position the HC-SR04 sensor above the IV bottle opening, facing down toward the liquid surface. Secure with a 3D-printed bracket or mounting tape.' },
                { title: 'Calibrate', desc: 'Adjust BOTTLE_EMPTY_DISTANCE and BOTTLE_FULL_DISTANCE constants to match your specific IV bottle dimensions' },
                { title: 'Test', desc: 'Open Serial Monitor at 115200 baud to verify readings. Fill and empty a test bottle to confirm level readings are accurate.' },
              ].map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="w-7 h-7 rounded-full bg-primary/15 text-primary text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{step.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Wiring */}
          <CodeBlock code={WIRING_DIAGRAM} title="wiring-diagram.txt" />

          {/* Firmware */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">Complete Firmware Code</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Copy this into Arduino IDE. Update <code className="text-primary font-mono text-xs bg-primary/10 px-1 py-0.5 rounded">WIFI_SSID</code>,{' '}
              <code className="text-primary font-mono text-xs bg-primary/10 px-1 py-0.5 rounded">WIFI_PASSWORD</code>, and{' '}
              <code className="text-primary font-mono text-xs bg-primary/10 px-1 py-0.5 rounded">SERVER_URL</code> before uploading.
            </p>
            <CodeBlock code={FIRMWARE_CODE} title="drip_detector.ino" />
          </section>

          {/* API Format */}
          <section className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Data Format (JSON)</h2>
            <p className="text-xs text-muted-foreground mb-3">Each device sends this JSON payload via HTTP POST:</p>
            <CodeBlock code={`{
  "patient_id":   "P-1001",
  "patient_name": "Maria Santos",
  "ward":         "ICU",
  "bed_number":   "1A",
  "device_id":    "DD-2001",
  "distance":     8.5,
  "fluid_level":  65.2,
  "status":       "stable",
  "battery":      94.3,
  "timestamp":    1234567890
}`} title="payload.json" />
          </section>
        </div>
      </div>
    </div>
  );
};

export default HardwarePage;
