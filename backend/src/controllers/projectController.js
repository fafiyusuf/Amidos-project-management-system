const pool = require("../config/db");
const ApiError = require("../utils/ApiError");

function serializeProject(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    taskCount: row.task_count !== undefined ? Number(row.task_count) : undefined,
    completedCount: row.completed_count !== undefined ? Number(row.completed_count) : undefined,
  };
}

// GET /api/projects - list projects owned by the current user, with task counts
async function listProjects(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT p.*,
              COUNT(t.id) AS task_count,
              COUNT(t.id) FILTER (WHERE t.status = 'completed') AS completed_count
       FROM projects p
       LEFT JOIN tasks t ON t.project_id = p.id
       WHERE p.owner_id = $1
       GROUP BY p.id
       ORDER BY p.updated_at DESC`,
      [req.user.id]
    );
    res.json({ projects: result.rows.map(serializeProject) });
  } catch (err) {
    next(err);
  }
}

// GET /api/projects/:id
async function getProject(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT p.*,
              COUNT(t.id) AS task_count,
              COUNT(t.id) FILTER (WHERE t.status = 'completed') AS completed_count
       FROM projects p
       LEFT JOIN tasks t ON t.project_id = p.id
       WHERE p.id = $1 AND p.owner_id = $2
       GROUP BY p.id`,
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) throw new ApiError(404, "Project not found");
    res.json({ project: serializeProject(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function createProject(req, res, next) {
  try {
    const { name, description = "" } = req.body;
    const result = await pool.query(
      `INSERT INTO projects (owner_id, name, description)
       VALUES ($1, $2, $3) RETURNING *`,
      [req.user.id, name.trim(), description]
    );
    res.status(201).json({ project: serializeProject(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const { name, description } = req.body;

    const existing = await pool.query("SELECT id FROM projects WHERE id = $1 AND owner_id = $2", [
      req.params.id,
      req.user.id,
    ]);
    if (!existing.rows[0]) throw new ApiError(404, "Project not found");

    const result = await pool.query(
      `UPDATE projects
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           updated_at = now()
       WHERE id = $3 AND owner_id = $4
       RETURNING *`,
      [name?.trim(), description, req.params.id, req.user.id]
    );
    res.json({ project: serializeProject(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const result = await pool.query(
      "DELETE FROM projects WHERE id = $1 AND owner_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) throw new ApiError(404, "Project not found");
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listProjects, getProject, createProject, updateProject, deleteProject };
