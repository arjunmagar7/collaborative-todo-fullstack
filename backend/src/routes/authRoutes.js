const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { register, login } = require("../controllers/authController");

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { message: "Too many attempts. Please try again later." } });

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
module.exports = router;
