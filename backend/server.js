require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 3000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set and contain at least 32 characters.");
  }
  await connectDB();
  app.listen(PORT, () => console.log(`API server running on http://localhost:${PORT}`));
}

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
