require('dotenv').config(); // ✅ Load .env variables before anything else

const express = require('express');
const connectDB = require('./DB'); // ✅ DB connection function

console.log("✅ .env loaded. PORT:", process.env.PORT); // Confirm env loading

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Connect to MongoDB
connectDB();

// ✅ Middleware
app.use(express.json());

// ✅ Register Routes
const authRoutes = require('./routes/auth'); // ✅ Correct path

app.use('/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('EduSync Server Running');
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
