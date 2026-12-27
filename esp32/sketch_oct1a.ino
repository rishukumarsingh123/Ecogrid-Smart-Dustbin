#include <ESP32Servo.h>
#include <TinyGPS++.h>

// =====================================================
// GPS - NEO-6M
// =====================================================
#define GPS_RX 16       // ESP32 RX <- GPS TX
#define GPS_TX 17       // ESP32 TX -> GPS RX

HardwareSerial gpsSerial(2);
TinyGPSPlus gps;

// GPS update interval
unsigned long lastGPSPrint = 0;
const unsigned long GPS_INTERVAL = 5000;


// =====================================================
// ULTRASONIC 1 - PERSON DETECTION
// =====================================================
#define PERSON_TRIG 5
#define PERSON_ECHO 18


// =====================================================
// ULTRASONIC 2 - GARBAGE LEVEL
// =====================================================
#define GARBAGE_TRIG 25
#define GARBAGE_ECHO 26


// =====================================================
// MQ-135
// =====================================================
#define MQ135_PIN 34
#define MQ135_THRESHOLD 150


// =====================================================
// SERVO
// =====================================================
#define SERVO_PIN 13
#define CLOSED_ANGLE 0
#define OPEN_ANGLE 110


// =====================================================
// BUZZER
// =====================================================
#define BUZZER_PIN 27


// =====================================================
// PERSON DETECTION
// =====================================================
#define PERSON_DETECT 30
#define PERSON_GONE 40


// =====================================================
// GARBAGE CALIBRATION
// =====================================================
#define EMPTY_DISTANCE 13.0
#define FULL_DISTANCE 1.0


// =====================================================
// OBJECTS
// =====================================================
Servo myServo;

bool lidOpen = false;


// =====================================================
// SERIAL OUTPUT TIMING
// =====================================================
unsigned long lastPrint = 0;
const unsigned long PRINT_INTERVAL = 1000;


// =====================================================
// GET DISTANCE
// =====================================================
float getDistance(int trigPin, int echoPin)
{
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);

  if (duration == 0)
    return -1;

  float distance = duration * 0.0343 / 2.0;

  if (distance < 1 || distance > 400)
    return -1;

  return distance;
}


// =====================================================
// SERVO MOVEMENT
// =====================================================
void moveServo(int startAngle, int endAngle)
{
  if (startAngle < endAngle)
  {
    for (int angle = startAngle; angle <= endAngle; angle++)
    {
      myServo.write(angle);
      delay(3);
    }
  }
  else
  {
    for (int angle = startAngle; angle >= endAngle; angle--)
    {
      myServo.write(angle);
      delay(3);
    }
  }
}


// =====================================================
// CALCULATE GARBAGE FILL
// =====================================================
float calculateFill(float distance)
{
  float fill =
    ((EMPTY_DISTANCE - distance) /
     (EMPTY_DISTANCE - FULL_DISTANCE)) * 100.0;

  if (fill < 0)
    fill = 0;

  if (fill > 100)
    fill = 100;

  return fill;
}


// =====================================================
// SETUP
// =====================================================
void setup()
{
  // ===================================================
  // SERIAL MONITOR
  // ===================================================
  Serial.begin(115200);


  // ===================================================
  // GPS
  // ===================================================
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);


  // ===================================================
  // PERSON ULTRASONIC
  // ===================================================
  pinMode(PERSON_TRIG, OUTPUT);
  pinMode(PERSON_ECHO, INPUT);


  // ===================================================
  // GARBAGE ULTRASONIC
  // ===================================================
  pinMode(GARBAGE_TRIG, OUTPUT);
  pinMode(GARBAGE_ECHO, INPUT);


  // ===================================================
  // MQ-135
  // ===================================================
  pinMode(MQ135_PIN, INPUT);
  analogReadResolution(12);


  // ===================================================
  // BUZZER
  // ===================================================
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);


  // ===================================================
  // SERVO
  // ===================================================
  myServo.attach(SERVO_PIN);
  myServo.write(CLOSED_ANGLE);


  delay(500);


  // ===================================================
  // START MESSAGE
  // ===================================================
  Serial.println();
  Serial.println("================================");
  Serial.println("       ECOGRID SMART DUSTBIN");
  Serial.println("================================");
  Serial.println("System Started");
  Serial.println("--------------------------------");
  Serial.println("GPS: NEO-6M");
  Serial.println("GPS RX: GPIO 16");
  Serial.println("GPS TX: GPIO 17");
  Serial.println("--------------------------------");
}


// =====================================================
// LOOP
// =====================================================
void loop()
{
  // ===================================================
  // GPS - CONTINUOUSLY READ DATA
  // ===================================================
  while (gpsSerial.available())
  {
    gps.encode(gpsSerial.read());
  }


  // ===================================================
  // PERSON SENSOR
  // ===================================================
  float personDistance =
    getDistance(PERSON_TRIG, PERSON_ECHO);


  // ===================================================
  // PERSON CONTROL
  // ===================================================
  if (personDistance > 0)
  {

    // -----------------------------------------------
    // PERSON DETECTED
    // -----------------------------------------------
    if (personDistance <= PERSON_DETECT)
    {
      digitalWrite(BUZZER_PIN, HIGH);

      if (!lidOpen)
      {
        moveServo(CLOSED_ANGLE, OPEN_ANGLE);
        lidOpen = true;
      }
    }


    // -----------------------------------------------
    // PERSON STILL NEAR
    // -----------------------------------------------
    else if (personDistance <= PERSON_GONE)
    {
      digitalWrite(BUZZER_PIN, HIGH);

      if (!lidOpen)
      {
        moveServo(CLOSED_ANGLE, OPEN_ANGLE);
        lidOpen = true;
      }
    }


    // -----------------------------------------------
    // PERSON GONE
    // -----------------------------------------------
    else
    {
      digitalWrite(BUZZER_PIN, LOW);

      if (lidOpen)
      {
        moveServo(OPEN_ANGLE, CLOSED_ANGLE);
        lidOpen = false;
      }
    }
  }


  // ===================================================
  // GARBAGE SENSOR
  // ===================================================
  delay(30);

  float garbageDistance =
    getDistance(GARBAGE_TRIG, GARBAGE_ECHO);

  float fillPercentage = -1;

  if (garbageDistance > 0)
  {
    fillPercentage =
      calculateFill(garbageDistance);
  }


  // ===================================================
  // MQ-135
  // ===================================================
  int gasValue = analogRead(MQ135_PIN);


  // ===================================================
  // SERIAL OUTPUT EVERY 1 SECOND
  // ===================================================
  if (millis() - lastPrint >= PRINT_INTERVAL)
  {
    lastPrint = millis();

    Serial.println();
    Serial.println("================================");


    // =================================================
    // PERSON
    // =================================================
    if (personDistance > 0)
    {
      Serial.print("Person Distance : ");
      Serial.print(personDistance, 1);
      Serial.println(" cm");
    }
    else
    {
      Serial.println("Person Distance : NO ECHO");
    }


    // =================================================
    // LID
    // =================================================
    Serial.print("Lid Status      : ");
    Serial.println(lidOpen ? "OPEN" : "CLOSED");


    // =================================================
    // GARBAGE
    // =================================================
    if (garbageDistance > 0)
    {
      Serial.print("Garbage Distance: ");
      Serial.print(garbageDistance, 1);
      Serial.println(" cm");


      Serial.print("Garbage Fill    : ");
      Serial.print(round(fillPercentage));
      Serial.println("%");


      if (fillPercentage < 40)
      {
        Serial.println("Garbage Status  : LOW");
      }
      else if (fillPercentage < 70)
      {
        Serial.println("Garbage Status  : MEDIUM");
      }
      else if (fillPercentage < 90)
      {
        Serial.println("Garbage Status  : ALMOST FULL");
      }
      else
      {
        Serial.println("Garbage Status  : FULL");
      }
    }
    else
    {
      Serial.println("Garbage Sensor  : NO ECHO");
    }


    // =================================================
    // MQ-135
    // =================================================
    Serial.print("MQ-135 Value    : ");
    Serial.println(gasValue);


    if (gasValue >= MQ135_THRESHOLD)
    {
      Serial.println("Odor Status     : HIGH");
    }
    else
    {
      Serial.println("Odor Status     : NORMAL");
    }


    // =================================================
    // GPS
    // =================================================
    Serial.println("--------------------------------");

    if (gps.location.isValid())
    {
      Serial.print("Latitude        : ");
      Serial.println(gps.location.lat(), 6);

      Serial.print("Longitude       : ");
      Serial.println(gps.location.lng(), 6);

      Serial.print("Satellites      : ");
      Serial.println(gps.satellites.value());

      Serial.print("Altitude        : ");
      Serial.print(gps.altitude.meters());
      Serial.println(" m");

      // Google Maps
      Serial.print("Google Maps     : ");
      Serial.print("https://www.google.com/maps?q=");
      Serial.print(gps.location.lat(), 6);
      Serial.print(",");
      Serial.println(gps.location.lng(), 6);
    }
    else
    {
      Serial.println("GPS Location    : SEARCHING...");

      Serial.print("GPS Satellites  : ");
      Serial.println(gps.satellites.value());
    }


    Serial.println("================================");
  }
}