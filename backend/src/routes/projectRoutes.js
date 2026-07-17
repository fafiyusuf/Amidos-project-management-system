const { Router } = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const requireAuth = require("../middleware/auth");
const {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const taskRoutes = require("./taskRoutes");

const router = Router();

router.use(requireAuth);

router.get("/", listProjects);

router.post(
  "/",
  [
    body("name").trim().isLength({ min: 1, max: 150 }).withMessage("Name is required (max 150 chars)"),
    body("description").optional({ nullable: true }).isString().isLength({ max: 5000 }),
  ],
  validate,
  createProject
);

router.get("/:id", [param("id").isUUID().withMessage("Invalid project id")], validate, getProject);

router.put(
  "/:id",
  [
    param("id").isUUID().withMessage("Invalid project id"),
    body("name").optional().trim().isLength({ min: 1, max: 150 }),
    body("description").optional({ nullable: true }).isString().isLength({ max: 5000 }),
  ],
  validate,
  updateProject
);

router.delete("/:id", [param("id").isUUID().withMessage("Invalid project id")], validate, deleteProject);

// Nested task routes: /api/projects/:projectId/tasks
router.use("/:projectId/tasks", taskRoutes);

module.exports = router;
