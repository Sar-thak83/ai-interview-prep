const jwt = require("jsonwebtoken");
const { isObjectIdOrHexString } = require("mongoose");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const token = /^Bearer (\S+)$/i.exec(req.get("authorization") || "")?.[1];
  if (!token) return res.status(401).json({ message: "Authentication required" });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (!isObjectIdOrHexString(decoded?.id)) {
    return res.status(401).json({ message: "Invalid token" });
  }

  req.user = await User.findById(decoded.id).select("-password");
  if (!req.user) return res.status(401).json({ message: "Authentication required" });

  next();
};

module.exports = { protect };
