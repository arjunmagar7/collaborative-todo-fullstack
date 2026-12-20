
const jwt = require("jsonwebtoken");
function requireAuth(req, res, next) {
  const parts = (req.headers.authorization || "").split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return res.status(401).json({ message: "Authentication required. Please log in." });
  }
  try {
    const payload = jwt.verify(parts[1], process.env.JWT_SECRET);
    if (!payload.sub) return res.status(401).json({ message: "Invalid authentication token." });
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired. Please log in again." });
  }
}
module.exports = requireAuth;
