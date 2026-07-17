const { Router } = require("express");
const { body, param, query } = require("express-validator");
const validate = require("../middleware/validate");
const requireAuth = require("../middleware/auth");
const {
  listTasksForProject,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

// mergeParams lets this router read :projectId from the parent router
const router = Router({ mergeParams: true });

router.use(requireAuth);

const STATUS_VALUES = ["todo", "in_progress", "completed"];

router.get(
  "/",
  [
    param("projectId").isUUID().withMessage("Invalid project id"),
    query("status").optional().isIn(STATUS_VALUES),
    query("search").optional().isString().trim().isLength({ max: 200 }),
  ],
  validate,
  listTasksForProject
);

router.post(
  "/",
  [
    param("projectId").isUUID().withMessage("Invalid project id"),
    body("title").trim().isLength({ min: 1, max: 200 }).withMessage("Title is required (max 200 chars)"),
    body("description").optional({ nullable: true }).isString().isLength({ max: 5000 }),
    body("status").optional().isIn(STATUS_VALUES).withMessage("Invalid status"),
    body("dueDate").optional({ nullable: true }).isISO8601().withMessage("Invalid due date"),
  ],
  validate,
  createTask
);

router.put(
  "/:id",
  [
    param("projectId").isUUID().withMessage("Invalid project id"),
    param("id").isUUID().withMessage("Invalid task id"),
    body("title").optional().trim().isLength({ min: 1, max: 200 }),
    body("description").optional({ nullable: true }).isString().isLength({ max: 5000 }),
    body("status").optional().isIn(STATUS_VALUES).withMessage("Invalid status"),
    body("dueDate").optional({ nullable: true }).isISO8601().withMessage("Invalid due date"),
  ],
  validate,
  updateTask
);

router.delete(
  "/:id",
  [param("projectId").isUUID().withMessage("Invalid project id"), param("id").isUUID().withMessage("Invalid task id")],
  validate,
  deleteTask
);

module.exports = router;
