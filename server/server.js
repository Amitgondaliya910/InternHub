require("dotenv").config();

const express = require("express");   //import express js
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const User = require("./models/User"); // Import User model
const taskRoutes = require("./routes/taskRoutes");
const joiningRoutes = require("./routes/joiningRoutes");

const app = express();  //create express application

// Connect Database
connectDB();  //connect to MongoDB using the connection string from .env file

// Middleware
app.use(
  cors({
    //origin: "http://localhost:3001",
   })  //react ne permisson ape
);
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes")); // Use authentication routes
app.use("/api/internships", require("./routes/internshipRoutes")); // Use internship routes
app.use("/api/student", require("./routes/studentRoutes")); // Use student routes
app.use("/api/applications", require("./routes/applicationRoutes")); // Use applications routes
app.use("/api/company", require("./routes/companyRoutes")); // Use company routes
app.use("/api/tasks", taskRoutes);
app.use("/api/joining", joiningRoutes);
app.use("/api/reviews", require("./routes/reviewRoutes")); // Use review routes
app.use("/api/admin", require("./routes/adminRoutes")); // Use admin routes
app.use("/api/notifications", require("./routes/notificationRoutes")); // Use notification routes
app.use("/api/contact", require("./routes/contactRoutes")); // Use contact routes
app.use("/api/messages", require("./routes/messageRoutes")); // Add messaging routes

const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Initialize CRON Jobs
require("./cron/internshipCron");
require("./cron/reminderCron");

const PORT = process.env.PORT || 5000;

// Create HTTP server for Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Or specify exact frontend URL
    methods: ["GET", "POST"]
  }
});

// Make io accessible to our router/controllers
app.set("io", io);

io.on("connection", (socket) => {
  console.log("A user connected to Socket.IO:", socket.id);

  // User joins their personal room to receive global conversation updates
  socket.on("joinUserRoom", (userId) => {
    socket.join(userId);
  });

  // User joins a specific conversation room
  socket.on("joinConversation", (conversationId) => {
    socket.join(conversationId);
  })

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});