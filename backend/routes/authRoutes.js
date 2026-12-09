const express = require("express");
const { randomUUID } = require("node:crypto");
const { writeFile } = require("node:fs/promises");
const path = require("node:path");
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);
router.post("/upload-image", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  const { buffer } = req.file;
  const isPng = buffer.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  const isJpeg = buffer.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"));
  if (!isPng && !isJpeg) {
    return res.status(400).json({ message: "Only PNG and JPEG images are allowed" });
  }

  const filename = `${randomUUID()}.${isPng ? "png" : "jpg"}`;
  await writeFile(path.join(__dirname, "../uploads", filename), buffer, { flag: "wx" });
  const protocol = process.env.NODE_ENV === "production" ? "https" : req.protocol;
  const origin = process.env.PUBLIC_API_ORIGIN || `${protocol}://${req.get("host")}`;
  const imageUrl = new URL(`/uploads/${filename}`, origin).href;
  res.status(200).json({ imageUrl });
});
module.exports = router;
