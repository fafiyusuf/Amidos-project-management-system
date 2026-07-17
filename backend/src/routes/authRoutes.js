const { Router } = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const requireAuth = require("../middleware/auth");
const { register, login, me } = require("../controllers/authController");

const router = Router();

router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Name must be 2-120 characters"),
    body("email").trim().isEmail().withMessage("A valid email is required").normalizeEmail(),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("email").trim().isEmail().withMessage("A valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

router.get("/me", requireAuth, me);

module.exports = router;
