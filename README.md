# ♻️ EcoGrid – Smart Waste Management System

**An IoT-powered smart waste management solution for cleaner, smarter, and more sustainable cities.**

EcoGrid is a full-stack IoT-based smart dustbin system designed to improve waste collection and monitoring through real-time sensor data, GPS tracking, and intelligent waste management.

The platform integrates an ESP32-based hardware system with a Node.js backend, MongoDB database, and an interactive web dashboard to provide real-time waste monitoring and collection management.

## 🚀 Key Features

- **Real-Time Waste Monitoring:** Monitors garbage levels using ultrasonic sensors.
- **Smart Lid Automation:** Automatically controls the dustbin lid based on human proximity.
- **Gas Detection:** Uses the MQ-135 sensor to monitor environmental gas readings.
- **GPS Tracking:** Tracks the geographical location of the smart dustbin.
- **Live Dashboard:** Displays sensor readings and device telemetry.
- **AI-Powered Chatbot:** Gemini API integration for intelligent user assistance.
- **Smart Pickup Requests:** Allows users to submit waste collection requests.
- **Database Management:** Stores sensor readings and pickup requests using MongoDB.
- **Automated Data Cleanup:** Supports automatic deletion of sensor records older than 24 hours.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, MongoDB Atlas |
| Hardware | ESP32 |
| Sensors | Ultrasonic Sensor, MQ-135 |
| GPS | NEO-6M GPS Module |
| AI Integration | Google Gemini API |
| Communication | Serial Communication (USB) |
| Tools | Arduino IDE, VS Code, Git, GitHub |

## 🔌 Hardware Components

- ESP32 Development Board
- Ultrasonic Sensor
- MQ-135 Gas Sensor
- Servo Motor
- NEO-6M GPS Module
- Buzzer
- LEDs
- USB Data Cable
- Smart Dustbin Structure

## 📂 Project Structure

```text
EcoGrid/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── config/
│   ├── models/
│   ├── routes/
│   └── controllers/
│
├── esp32/
│   └── serial-json-output.txt
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
└── README.md
```

*Adjust the folder structure above if your actual repository uses a different arrangement.*

## ⚙️ Installation & Setup

### 1. Prerequisites

Install the following:

- [Node.js LTS](https://nodejs.org/)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) or MongoDB Atlas
- [Arduino IDE](https://www.arduino.cc/en/software)
- ESP32 USB drivers (if required)

### 2. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd EcoGrid
```

### 3. Configure ESP32

1. Open your ESP32 sketch in Arduino IDE.
2. Configure the required sensors and GPIO pins.
3. Add the JSON serial output helper.
4. Upload the modified sketch to ESP32.
5. Set the baud rate to `115200`.

The ESP32 should transmit one JSON object per line.

Example:

```json
{
  "personDistance": 25.5,
  "lidOpen": false,
  "garbageDistance": 9.3,
  "fillPercentage": 75,
  "gasValue": 120,
  "gpsValid": true
}
```

### 4. Configure Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`.

Configure your environment variables:

```env
PORT=5000
SERIAL_PORT=COM5
BAUD_RATE=115200
MONGODB_URI=mongodb://127.0.0.1:27017/ecogrid
GEMINI_API_KEY=your_gemini_api_key
```

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string.

**Important:** Never upload your `.env` file, API keys, or database credentials to GitHub.

### 5. Run the Application

Ensure MongoDB is running and the ESP32 is connected.

```bash
npm run dev
```

Open your browser:

```text
http://localhost:5000
```

The Express server serves the frontend and backend API from the same origin.

## 🔗 API Documentation

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server, database, and serial status |
| GET | `/api/sensors/latest` | Retrieve latest sensor reading |
| GET | `/api/sensors/history?limit=50` | Retrieve recent sensor history |
| POST | `/api/pickups` | Create a waste collection request |
| GET | `/api/pickups` | Retrieve pickup requests |

### Pickup Request Example

```json
{
  "name": "Rishu",
  "phone": "XXXXXXXXXX",
  "address": "Kolkata, West Bengal",
  "note": "Dustbin is almost full"
}
```

## 📊 System Workflow

1. ESP32 collects readings from connected sensors.
2. Sensor readings are transmitted as JSON through USB serial communication.
3. Node.js reads and processes incoming sensor data.
4. MongoDB stores the sensor readings.
5. The frontend dashboard displays the latest telemetry.
6. Users can submit waste collection requests.
7. The Gemini-powered chatbot assists users with queries.

## 🔐 Important Configuration & Notes

- Close Arduino IDE Serial Monitor before starting the Node.js serial connection.
- Ensure the correct ESP32 COM port and baud rate are configured.
- GPS may not receive a valid location indoors.
- MQ-135 readings are raw ADC values, not calibrated gas concentrations.
- Garbage fill percentage depends on sensor calibration.
- The current starter configuration supports one bin: `ECOGRID-001`.
- Add authentication and authorization before public deployment.
- For cloud deployment, use Wi-Fi with MQTT or HTTP instead of relying on a local USB serial connection.

## 🔮 Future Enhancements

- Multiple smart dustbin monitoring.
- Cloud-based IoT communication.
- Municipal authority dashboard.
- Intelligent garbage collection route optimization.
- Waste collection analytics and reports.
- Mobile application integration.
- Role-based access for users and administrators.
- Improved gas calibration and environmental monitoring.

## 🎯 Project Objective

The primary objective of EcoGrid is to reduce manual monitoring, improve waste collection efficiency, and support the development of cleaner and smarter cities through IoT and full-stack web technologies.

## 👨‍💻 Developer

**Rishu Kumar Singh**

B.Tech – Computer Science & Engineering (Artificial Intelligence)

Institute of Engineering and Management, Kolkata

- GitHub: https://github.com/rishukumarsingh123
- LinkedIn: https://www.linkedin.com/in/rishu-kumar-singh-3aa159365/

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with technology, designed for sustainability. 🌱**