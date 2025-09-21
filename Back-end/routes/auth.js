const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { check, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config/default.json");
const User = require("../modul/users");

// @route   GET /api/auth
// @desc    Get all users (for demonstration)
// @access  Public
router.get("/",auth, async (req, res) => {
    try {
        const user = await User.findOne({
      where: { id: req.user.id },
      attributes: { exclude: ["password"] },
    });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// @route   POST /api/auth
// @desc    Authenticate user (email/password)
// @access  Public
router.post(
    "/",
    [
        check("email", "Please include a valid email").isEmail(),
        check("password", "Password is required").exists()
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;
        try {
            const user = await User.findOne({ where: { email } });
            if (!user) {
                return res.status(401).json({ error: "Invalid credentials" });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ error: "Invalid credentials" });
            }

            const payload = {
                user: {
                    id: user.id,
                    email: user.email,
                    user_type: user.user_type
                }
            };

            const token = jwt.sign(
                payload,
                config.jwt_secret,
                { expiresIn: config.jwt_expiration }
            );

            res.json({ token });
        } catch (err) {
            res.status(500).json({ error: "Server error" });
        }
    }
);

module.exports = router;