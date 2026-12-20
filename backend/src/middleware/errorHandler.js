
function notFound(req, res) {
  return res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
  if (error.name === "ValidationError" || error.name === "CastError") return res.status(400).json({ message: "The supplied data is invalid." });
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Request body contains invalid JSON." });
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  return res.status(status).json({ message: status === 500 ? "An unexpected server error occurred." : error.message });
}
module.exports = { notFound, errorHandler };
