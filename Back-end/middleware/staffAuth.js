const jwt = require("jsonwebtoken");
const config = require("../config/default.json");

const jwt_sec = config.jwt_secret;

module.exports = function (req, res, next) {
  // Get token from header
  const token = req.header("x-auth-token");

  // Check if not token
  if (!token) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, jwt_sec);
    req.user = decoded.user;
    
    // Check if user is staff or admin
    if (req.user.user_type !== 'staff' && req.user.user_type !== 'admin') {
      return res.status(403).json({ msg: "Access denied. Staff privileges required." });
    }
    
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};
