// there is always somethings to improve.

const express = require("express");
const multer = require("multer");
const config = require("./config/default.json");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const problemRoutes = require("./routes/problems");
const voteRoutes = require("./routes/votes");
const adminRoutes = require("./routes/admin");

const PORT = config.Port || 3000;
const app = express();

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/problems", problemRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/admin", adminRoutes);



app.listen(PORT, () => {
  console.log(`Server is running on port: http://localhost:${PORT}`);
});
