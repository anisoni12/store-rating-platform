const express = require("express");
const { signup, login, updatePassword } = require("../controllers/authController");
const validate = require("../middleware/validate");
const { signupSchema, loginSchema, updatePasswordSchema } = require("../utils/validation");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
router.put("/password", authenticate, validate(updatePasswordSchema), updatePassword);

module.exports = router;
