
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
const { GoogleGenAI } = require("@google/genai");

const SensorReading = require("./models/SensorReading");
const PickupRequest = require("./models/PickupRequest");

const app = express();

// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use(express.static(path.join(__dirname, "../frontend")));

// ======================================
// SERVER CONFIGURATION
// ======================================

const PORT = process.env.PORT || 5000;

const SAVE_INTERVAL = 30 * 1000;

let lastSavedAt = 0;
let saving = false;

// ======================================
// GEMINI AI CONFIGURATION
// ======================================

const GEMINI_MODEL =
    process.env.GEMINI_MODEL || "gemini-2.5-flash";

const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    })
    : null;

console.log("Gemini configured:", !!ai);
console.log("Gemini model:", GEMINI_MODEL);

// ======================================
// DATABASE CONNECTION
// ======================================

async function connectDatabase() {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Atlas Connected Successfully!");

    await SensorReading.createIndexes();

    console.log("Sensor database indexes checked.");
}

// ======================================
// SENSOR APIs
// ======================================

// Get latest sensor reading

app.get("/api/sensors/latest", async (req, res) => {
    try {
        const reading = await SensorReading.findOne()
            .sort({ receivedAt: -1 })
            .lean();

        if (!reading) {
            return res.status(404).json({
                message: "No sensor data available."
            });
        }

        res.json(reading);

    } catch (error) {
        console.error("Latest sensor error:", error.message);

        res.status(500).json({
            message: "Unable to fetch latest sensor data."
        });
    }
});

// Get sensor history

app.get("/api/sensors/history", async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 50, 1),
            500
        );

        const readings = await SensorReading.find()
            .sort({ receivedAt: -1 })
            .limit(limit)
            .lean();

        res.json(readings);

    } catch (error) {
        console.error("Sensor history error:", error.message);

        res.status(500).json({
            message: "Unable to fetch sensor history."
        });
    }
});

// ======================================
// PICKUP REQUEST APIs
// ======================================

// Submit pickup request

app.post("/api/pickups", async (req, res) => {
    try {
        const { name, phone, address, note } = req.body;

        if (
            typeof name !== "string" ||
            typeof phone !== "string" ||
            typeof address !== "string" ||
            !name.trim() ||
            !phone.trim() ||
            !address.trim()
        ) {
            return res.status(400).json({
                message: "Name, phone and address are required."
            });
        }

        const pickup = await PickupRequest.create({
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            note: typeof note === "string" ? note.trim() : ""
        });

        res.status(201).json({
            message: "Pickup request submitted successfully!",
            pickup
        });

    } catch (error) {
        console.error("Pickup request error:", error.message);

        res.status(500).json({
            message: "Unable to submit pickup request."
        });
    }
});

// Get all pickup requests

app.get("/api/pickups", async (req, res) => {
    try {
        const pickups = await PickupRequest.find()
            .sort({ createdAt: -1 })
            .lean();

        res.json(pickups);

    } catch (error) {
        console.error("Pickup fetch error:", error.message);

        res.status(500).json({
            message: "Unable to fetch pickup requests."
        });
    }
});

// ======================================
// HEALTH CHECK
// ======================================

app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "EcoGrid backend is running",

        database:
            mongoose.connection.readyState === 1
                ? "Connected"
                : "Disconnected",

        chatbot: ai ? "Configured" : "Not configured",

        model: GEMINI_MODEL,

        esp32: serialPort && serialPort.isOpen
            ? "Connected"
            : "Disconnected"
    });
});

// ======================================
// ESP32 SERIAL CONNECTION
// ======================================

let serialPort = null;

function connectESP32() {
    const serialPath = process.env.SERIAL_PORT;
    const baudRate = Number(process.env.BAUD_RATE) || 115200;

    if (!serialPath) {
        console.log("SERIAL_PORT not configured. ESP32 disabled.");
        return;
    }

    serialPort = new SerialPort({
        path: serialPath,
        baudRate: baudRate,
        autoOpen: false
    });

    const parser = serialPort.pipe(
        new ReadlineParser({
            delimiter: "\n"
        })
    );

    serialPort.on("open", () => {
        console.log(`ESP32 connected on ${serialPath}`);
    });

    serialPort.on("error", (error) => {
        console.error("ESP32 serial error:", error.message);
    });

    serialPort.on("close", () => {
        console.log("ESP32 serial connection closed.");
    });

    parser.on("data", async (line) => {
        if (saving) return;

        if (Date.now() - lastSavedAt < SAVE_INTERVAL) {
            return;
        }

        let data;

        try {
            data = JSON.parse(line.trim());
        } catch {
            console.error("Invalid sensor JSON:", line);
            return;
        }

        if (!data.binId) {
            console.log("Sensor reading missing binId.");
            return;
        }

        saving = true;

        try {
            const reading = new SensorReading({
                binId: data.binId,

                personDistance: data.personDistance ?? null,
                lidStatus: data.lidStatus || "UNKNOWN",

                garbageDistance: data.garbageDistance ?? null,
                fillPercentage: data.fillPercentage ?? null,
                garbageStatus: data.garbageStatus || "UNKNOWN",

                gasValue: data.gasValue ?? null,
                odorStatus: data.odorStatus || "UNKNOWN",

                gpsValid: data.gpsValid ?? false,
                latitude: data.latitude ?? null,
                longitude: data.longitude ?? null,
                satellites: data.satellites ?? 0,
                altitude: data.altitude ?? null
            });

            await reading.save();

            lastSavedAt = Date.now();

            console.log(
                "Saved sensor reading:",
                data.binId,
                data.fillPercentage ?? "--",
                "%"
            );

        } catch (error) {
            console.error("MongoDB save error:", error.message);

        } finally {
            saving = false;
        }
    });

    serialPort.open((error) => {
        if (error) {
            console.error("Unable to open ESP32 port:", error.message);
        }
    });
}

// ======================================
// GEMINI AI CHATBOT
// ======================================

async function generateReply(messages) {
    const contents = messages.map((message) => ({
        role: message.role === "assistant" ? "model" : "user",

        parts: [
            {
                text: message.content.trim()
            }
        ]
    }));

    const response = await ai.models.generateContent({
        model: GEMINI_MODEL,

        contents: contents,

        config: {
            systemInstruction: `
You are EcoGrid AI, an intelligent assistant
for an IoT-based Smart Waste Management System.

Your responsibilities:

1. Explain smart waste management.
2. Answer garbage segregation questions.
3. Explain recycling and environmental protection.
4. Help users understand EcoGrid features.
5. Suggest ways to reduce waste.
6. Explain IoT sensors and smart dustbins.
7. Explain how ESP32 and IoT work.

Rules:

- Be friendly and professional.
- Use simple English.
- Give clear and useful answers.
- Never invent live sensor readings.
- Never claim to control the physical dustbin.
- Keep answers concise and helpful.
- For unrelated questions, politely redirect users
  toward EcoGrid and environmental topics.
`
        }
    });

    return response.text;
}

// ======================================
// CHAT API
// ======================================

app.post("/chat", async (req, res) => {
    try {
        if (!ai) {
            return res.status(503).json({
                error: "Gemini API key is not configured."
            });
        }

        const { messages } = req.body;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please provide a message."
            });
        }

        if (messages.length > 20) {
            return res.status(400).json({
                error: "Maximum 20 messages are allowed."
            });
        }

        const invalidMessages = messages.some((message) =>
            !message ||
            !["user", "assistant"].includes(message.role) ||
            typeof message.content !== "string" ||
            !message.content.trim() ||
            message.content.length > 5000
        );

        if (invalidMessages) {
            return res.status(400).json({
                error: "Invalid chat messages."
            });
        }

        if (messages[0].role !== "user") {
            return res.status(400).json({
                error: "Conversation must start with a user message."
            });
        }

        // Validate alternating user/model roles.
        for (let i = 1; i < messages.length; i++) {
            if (messages[i].role === messages[i - 1].role) {
                return res.status(400).json({
                    error: "Chat messages must alternate between user and assistant."
                });
            }
        }

        if (messages[messages.length - 1].role !== "user") {
            return res.status(400).json({
                error: "The latest message must be from the user."
            });
        }

        const reply = await generateReply(messages);

        if (!reply || !reply.trim()) {
            throw new Error("Gemini returned an empty response.");
        }

        res.json({
            reply: reply.trim()
        });

    } catch (error) {
        console.error("\n========== GEMINI API ERROR ==========");
        console.error("Message:", error.message);
        console.error("Status:", error.status || "Unknown");
        console.error("======================================\n");

        const status = Number(error.status);

        res.status(
            [400, 401, 403, 404, 429].includes(status)
                ? status
                : 500
        ).json({
            error: status === 401 || status === 403
                ? "Gemini API authentication failed. Check your API key."
                : status === 404
                    ? "Gemini model not found. Check GEMINI_MODEL in .env."
                    : status === 429
                        ? "Gemini API quota exceeded. Please try again later."
                        : "Gemini is temporarily unavailable. Please try again."
        });
    }
});

// ======================================
// START SERVER
// ======================================

async function startServer() {
    try {
        await connectDatabase();

        app.listen(PORT, () => {
            console.log("--------------------------------");
            console.log(`EcoGrid server: http://localhost:${PORT}`);
            console.log(`Chatbot: http://localhost:${PORT}/chat`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log("--------------------------------");
        });

        connectESP32();

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
