const { Router } = require("express");
const { query } = require("express-validator");
const validate = require("../middleware/validate");
const requireAuth = require("../middleware/auth");
const { listTasksForUser } = require("../controllers/taskController");

const router = Router();

router.get(
  "/",
  requireAuth,
  [
    query("status").optional().isIn(["todo", "in_progress", "completed"]),
    query("search").optional().isString().trim().isLength({ max: 200 }),
  ],
  validate,
  listTasksForUser
);

module.exports = router;
