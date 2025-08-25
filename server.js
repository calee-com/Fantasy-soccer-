import express from "express";
import cors from "cors";
import admin from "firebase-admin";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const serviceAccount = JSON.parse(
  fs.readFileSync("./serviceAccountKey.json", "utf-8")
);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use(express.static(path.join(__dirname, "public"))); // serve frontend assets

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DB_URL,
});

const db = admin.firestore();

// Middleware to verify Firebase token
async function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split("Bearer ")[1];
  if (!token) return res.status(401).send("Unauthorized");

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).send("Invalid Token");
  }
}

// Set view engine (EJS templates)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes for pages
app.get("/", (req, res) => {
  res.render("index");
});

app.get("/playnow", (req, res) => {
  res.render("playnow");
});

app.get("/dashboard", (req, res) => {
  res.render("dashboard");
});

// API: Create contest
app.post("/contest/create", verifyToken, async (req, res) => {
  try {
    const { name, entryFee, prize } = req.body;
    await db.collection("contests").add({
      name,
      entryFee,
      prize,
      createdBy: req.user.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.send({ message: "Contest created successfully" });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// API: List contests
app.get("/contest/list", async (req, res) => {
  const contests = await db.collection("contests").get();
  res.send(contests.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
});

// API: Leaderboard (dummy for now)
app.get("/api/leaderboard", (req, res) => {
  const leaderboard = [
    { username: "Messi", points: 120 },
    { username: "Ronaldo", points: 110 },
    { username: "Mbappe", points: 105 },
  ];
  res.json(leaderboard);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
