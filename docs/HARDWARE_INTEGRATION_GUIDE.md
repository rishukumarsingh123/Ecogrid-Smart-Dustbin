# EcoGrid: ESP32 Hardware Integration & Sensor Calibration Guide

This manual is prepared specifically for the hardware engineer responsible for integrating the physical ESP32 microcontroller, sensors, servo lid mechanism, and GPS module with the EcoGrid software platform.

---

## 1. Hardware Architecture & Component Specifications

| Component | Model | Function in EcoGrid | Operating Voltage | Interface to ESP32 |
|---|---|---|---|---|
| **Microcontroller** | ESP32 NodeMCU DevKit V1 | Main controller, sensor acquisition, Wi-Fi & Serial telemetry | 5V DC (USB) / 3.3V Logic | Built-in 802.11 b/g/n Wi-Fi |
| **Ultrasonic Sensor** | HC-SR04 / JSN-SR04T | Measures distance to waste surface (Equation 4.1) | 5V VCC | Trigger: GPIO 5, Echo: GPIO 18 (via 1k/2k voltage divider) |
| **Gas / Odor Sensor** | MQ-135 | Detects volatile organic decomposition gases (NH3, NOx, Alcohol, Benzene, CO2) | 5V VCC | Analog A0 -> ESP32 GPIO 34 (ADC1_CH6) |
| **GPS Receiver** | u-blox NEO-6M | Acquires geographical coordinates (Latitude, Longitude, Altitude, Satellites) | 3.3V - 5V | TX -> ESP32 GPIO 16 (RX2), RX -> ESP32 GPIO 17 (TX2) |
| **Servo Motor** | SG90 / MG995 | Automates contactless dustbin lid opening | 5V VCC | PWM Signal: GPIO 19 |
| **Proximity Ultrasonic** | HC-SR04 | Detects approaching citizen to open lid automatically | 5V VCC | Trigger: GPIO 23, Echo: GPIO 22 |
| **Visual Indicators** | 5mm LEDs (Green, Red) | Local status indication (Green = OK, Red = Overflow / Odor) | 3.3V (via 220Ω resistor) | GPIO 26 (Green), GPIO 27 (Red) |

---

## 2. Electrical Wiring Diagram & Voltage Protection

> [!CAUTION]
> **ESP32 GPIO Voltage Rating**: ESP32 GPIO pins are strictly **3.3V tolerant**. The HC-SR04 Echo pin outputs 5V pulses. You **MUST** use a simple 2-resistor voltage divider (1 kΩ and 2 kΩ) or a logic level shifter between HC-SR04 Echo and the ESP32 input pin. Direct 5V will permanently damage the ESP32 GPIOs!

```
[HC-SR04 Echo (5V)] ---> [1 kΩ Resistor] ---> [ESP32 GPIO 18 (3.3V)]
                                         |
                                   [2 kΩ Resistor]
                                         |
                                       [GND]
```

---

## 3. Sensor Calibration & Mathematical Formulations

### 3.1 Ultrasonic Fill-Level Computation
The round-trip time $t$ (in microseconds) of the ultrasonic pulse is converted into distance $D$ (in centimeters):

$$D = \frac{v \times t}{2} = \frac{0.0343 \times t}{2}$$

If ambient air temperature compensation is enabled with temperature $T$ (°C):

$$v \approx 331.3 + 0.606 \times T \quad (\text{m/s})$$

The fill percentage $F$ is calculated relative to the reference container height $H$ (for the prototype dustbin, $H = 16.67\text{ cm}$):

$$F_{\text{raw}} = \frac{H - D}{H} \times 100$$

$$F = \min(100, \max(0, F_{\text{raw}}))$$

### 3.2 MQ-135 Odor Threshold Calibration
- **Pre-heating / Burn-in Requirement**: MQ-135 sensors require an initial burn-in period of 24–48 hours for the tin dioxide ($SnO_2$) heating element to stabilize.
- **Raw ADC Threshold**: The ESP32 12-bit ADC produces values between 0 and 4095. Under attenuation `ADC_11db` (0–3.3V range), normal clean ambient indoor air reads **120–220 ADC**. Organic decomposition gases emit substantial VOC spikes pushing readings past **250 ADC**.
- **Threshold Rule**:
  - $G < 250\text{ ADC}$: `NORMAL`
  - $G \ge 250\text{ ADC}$: `HIGH` (Triggers Odor Warning Alert)

---

## 4. Production Arduino Sketch: Option A (USB Serial)

Add this complete, verified sketch to your ESP32 in Arduino IDE when using USB Serial communication with the Node.js backend:

```cpp
#include <HardwareSerial.h>
#include <TinyGPS++.h>
#include <ESP32Servo.h>

// Pins Configuration
#define TRIG_GARBAGE 5
#define ECHO_GARBAGE 18
#define TRIG_PERSON  23
#define ECHO_PERSON  22
#define MQ135_PIN    34
#define SERVO_PIN    19
#define LED_GREEN    26
#define LED_RED      27

// Calibrated Parameters
const char* BIN_ID = "ECOGRID_001";
const float REFERENCE_HEIGHT_CM = 16.67; // Empty bin depth
const int MQ135_THRESHOLD = 250;         // Odor alarm threshold
const unsigned long REPORT_INTERVAL = 30000; // 30 seconds

TinyGPSPlus gps;
HardwareSerial ss(2); // Serial2 for GPS (RX2=16, TX2=17)
Servo lidServo;

unsigned long lastReportTime = 0;

float measureDistance(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  
  long duration = pulseIn(echoPin, HIGH, 30000); // 30ms timeout
  if (duration == 0) return -1.0;
  return (duration * 0.0343) / 2.0;
}

void setup() {
  Serial.begin(115200);
  ss.begin(9600, SERIAL_8N1, 16, 17);
  
  pinMode(TRIG_GARBAGE, OUTPUT);
  pinMode(ECHO_GARBAGE, INPUT);
  pinMode(TRIG_PERSON, OUTPUT);
  pinMode(ECHO_PERSON, INPUT);
  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  
  lidServo.attach(SERVO_PIN);
  lidServo.write(0); // Lid closed initially
  
  digitalWrite(LED_GREEN, HIGH);
  digitalWrite(LED_RED, LOW);
}

void loop() {
  // Feed GPS stream
  while (ss.available() > 0) {
    gps.encode(ss.read());
  }

  // Check proximity for smart lid automation
  float personDist = measureDistance(TRIG_PERSON, ECHO_PERSON);
  bool lidOpen = false;
  if (personDist > 0 && personDist < 25.0) {
    lidServo.write(90); // Open lid
    lidOpen = true;
    delay(3000);
    lidServo.write(0);  // Close lid
  }

  // Periodic Telemetry Transmission
  if (millis() - lastReportTime >= REPORT_INTERVAL) {
    lastReportTime = millis();

    float garbageDist = measureDistance(TRIG_GARBAGE, ECHO_GARBAGE);
    float fillPercentage = 0.0;
    if (garbageDist > 0) {
      fillPercentage = ((REFERENCE_HEIGHT_CM - garbageDist) / REFERENCE_HEIGHT_CM) * 100.0;
      if (fillPercentage < 0.0) fillPercentage = 0.0;
      if (fillPercentage > 100.0) fillPercentage = 100.0;
    }

    int gasValue = analogRead(MQ135_PIN);
    bool odorHigh = (gasValue >= MQ135_THRESHOLD);

    // Update LED indicators
    if (fillPercentage >= 80.0 || odorHigh) {
      digitalWrite(LED_RED, HIGH);
      digitalWrite(LED_GREEN, LOW);
    } else {
      digitalWrite(LED_RED, LOW);
      digitalWrite(LED_GREEN, HIGH);
    }

    // Emit JSON Line formatted for Node.js ReadlineParser
    Serial.print("{\"binId\":\"");
    Serial.print(BIN_ID);
    Serial.print("\",\"personDistance\":");
    if (personDist > 0) Serial.print(personDist, 1); else Serial.print("null");
    Serial.print(",\"lidStatus\":\"");
    Serial.print(lidOpen ? "OPEN" : "CLOSED");
    Serial.print("\",\"garbageDistance\":");
    if (garbageDist > 0) Serial.print(garbageDist, 1); else Serial.print("null");
    Serial.print(",\"fillPercentage\":");
    Serial.print(fillPercentage, 1);
    Serial.print(",\"garbageStatus\":\"");
    if (fillPercentage >= 90) Serial.print("FULL");
    else if (fillPercentage >= 70) Serial.print("ALMOST FULL");
    else if (fillPercentage >= 40) Serial.print("MEDIUM");
    else Serial.print("LOW");
    Serial.print("\",\"gasValue\":");
    Serial.print(gasValue);
    Serial.print(",\"odorStatus\":\"");
    Serial.print(odorHigh ? "HIGH" : "NORMAL");
    Serial.print("\",\"gpsValid\":");
    Serial.print(gps.location.isValid() ? "true" : "false");
    Serial.print(",\"latitude\":");
    if (gps.location.isValid()) Serial.print(gps.location.lat(), 6); else Serial.print("null");
    Serial.print(",\"longitude\":");
    if (gps.location.isValid()) Serial.print(gps.location.lng(), 6); else Serial.print("null");
    Serial.print(",\"satellites\":");
    Serial.print(gps.satellites.isValid() ? gps.satellites.value() : 0);
    Serial.print(",\"altitude\":");
    if (gps.altitude.isValid()) Serial.print(gps.altitude.meters(), 1); else Serial.print("null");
    Serial.println("}");
  }
}
```

---

## 5. Production Arduino Sketch: Option B (Wi-Fi HTTP REST Ingestion)

When connecting the smart dustbin over urban Wi-Fi or 4G/5G mobile hotspot, the ESP32 posts telemetry directly to the EcoGrid ingestion API:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "http://YOUR_SERVER_IP:5000/api/sensors/ingest";

void transmitHttpTelemetry(String jsonPayload) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");
    
    int httpResponseCode = http.POST(jsonPayload);
    if (httpResponseCode > 0) {
      Serial.printf("HTTP Response code: %d\n", httpResponseCode);
    } else {
      Serial.printf("HTTP Error: %s\n", http.errorToString(httpResponseCode).c_str());
    }
    http.end();
  }
}
```

---

## 6. Hardware Verification Checklist Before Handover

- [ ] USB Drivers (CP2102 / CH340) installed on field testing laptop.
- [ ] Voltage divider on HC-SR04 Echo pin verified with multimeter (< 3.3V).
- [ ] MQ-135 sensor burned in for at least 24 hours.
- [ ] GPS antenna positioned with unobstructed view of the sky for satellite lock.
- [ ] Arduino Serial Monitor closed before booting the Node.js backend (`server.js`).
