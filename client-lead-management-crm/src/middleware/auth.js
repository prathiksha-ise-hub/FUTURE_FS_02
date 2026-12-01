const jwt = require("jsonwebtoken");

function protect(req, res, next) {
  const token = req.cookies.crm_token;
  if (!token) return res.status(401).json({ message: "Please log in to continue." });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.clearCookie("crm_token");
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }
}
module.exports = { protect };