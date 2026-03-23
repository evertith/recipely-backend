const jwt = require("jsonwebtoken");
const MealSession = require("../models/MealSession");
const { runChefAssistant } = require("../agent/graph");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

function setupSessionHandler(io) {
  // Auth middleware for Socket.IO
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.userId = decoded.id;
      socket.userEmail = decoded.email;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.userId}`);

    // Create a new session
    socket.on("session:create", async (callback) => {
      try {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let code = "";
        for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];

        const session = await MealSession.create({
          code,
          participants: [socket.userId],
          status: "waiting",
        });

        socket.join(code);
        socket.sessionCode = code;
        callback({ success: true, session });
      } catch (err) {
        callback({ success: false, error: err.message });
      }
    });

    // Join an existing session
    socket.on("session:join", async ({ code }, callback) => {
      try {
        const session = await MealSession.findOne({ code: code.toUpperCase() });
        if (!session) return callback({ success: false, error: "Session not found" });

        if (!session.participants.includes(socket.userId)) {
          session.participants.push(socket.userId);
        }
        if (session.status === "waiting") session.status = "active";
        await session.save();

        socket.join(code);
        socket.sessionCode = code;

        io.to(code).emit("session:userJoined", {
          userId: socket.userId,
          session,
        });

        callback({ success: true, session });
      } catch (err) {
        callback({ success: false, error: err.message });
      }
    });

    // Add ingredient to session
    socket.on("session:addIngredient", async ({ name, amount }) => {
      const code = socket.sessionCode;
      if (!code) return;

      try {
        const session = await MealSession.findOne({ code });
        if (!session) return;

        const ingredient = { name, addedBy: socket.userId, amount: amount || "" };
        session.ingredients.push(ingredient);
        await session.save();

        io.to(code).emit("session:ingredientAdded", {
          ingredient: session.ingredients[session.ingredients.length - 1],
          userId: socket.userId,
        });
      } catch (err) {
        console.error("Add ingredient error:", err);
      }
    });

    // Remove ingredient from session
    socket.on("session:removeIngredient", async ({ ingredientId }) => {
      const code = socket.sessionCode;
      if (!code) return;

      try {
        const session = await MealSession.findOne({ code });
        if (!session) return;

        session.ingredients.pull({ _id: ingredientId });
        await session.save();

        io.to(code).emit("session:ingredientRemoved", { ingredientId });
      } catch (err) {
        console.error("Remove ingredient error:", err);
      }
    });

    // Generate meals from combined ingredients
    socket.on("session:generate", async () => {
      const code = socket.sessionCode;
      if (!code) return;

      try {
        const session = await MealSession.findOne({ code });
        if (!session || session.ingredients.length === 0) return;

        session.status = "generating";
        await session.save();
        io.to(code).emit("session:generating");

        const ingredientList = session.ingredients
          .map((i) => `${i.amount || ""} ${i.name}`.trim())
          .join("\n");

        const prompt = `Given ONLY the following ingredients, suggest 1-3 meals. For each meal provide: title, servings estimate, list of ingredients used, and step-by-step instructions. Be creative but realistic — don't require ingredients not in the list.\n\nAvailable ingredients:\n${ingredientList}\n\nRespond with a JSON array of meal objects with keys: title, servings, ingredients (array of strings), instructions (array of strings).`;

        const result = await runChefAssistant(prompt, null, "creative");

        let meals = [];
        try {
          const jsonStr = result.response.replace(/```json\n?/g, "").replace(/```\n?/g, "");
          meals = JSON.parse(jsonStr);
        } catch {
          meals = [{ title: "AI Suggested Meal", instructions: [result.response] }];
        }

        session.generatedMeals = meals;
        session.status = "complete";
        await session.save();

        io.to(code).emit("session:complete", { meals, session });
      } catch (err) {
        console.error("Generation error:", err);
        io.to(code).emit("session:error", { error: "Failed to generate meals" });
      }
    });

    // Typing indicator
    socket.on("session:typing", () => {
      const code = socket.sessionCode;
      if (code) {
        socket.to(code).emit("session:userTyping", { userId: socket.userId });
      }
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.userId}`);
    });
  });
}

module.exports = setupSessionHandler;
