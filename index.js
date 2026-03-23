require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const authRoutes = require("./routes/auth");
const recipeRoutes = require("./routes/recipes");
const pantryRoutes = require("./routes/pantry");
const sessionRoutes = require("./routes/sessions");
const aiRoutes = require("./routes/ai");
const setupSessionHandler = require("./socket/sessionHandler");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5316;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const CORS_ORIGINS = [CLIENT_URL, CLIENT_URL.replace("www.", ""), CLIENT_URL.replace("://", "://www.")].filter((v, i, a) => a.indexOf(v) === i);

// Middleware
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));
app.use(express.json());

// Routes
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/pantry", pantryRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/ai", aiRoutes);

// Socket.IO
const io = new Server(server, {
  cors: { origin: CORS_ORIGINS, credentials: true },
});
setupSessionHandler(io);

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/recipely")
  .then(() => {
    console.log("Connected to MongoDB");
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
