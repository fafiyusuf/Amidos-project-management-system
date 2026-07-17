const pool = require("../config/db");
const ApiError = require("../utils/ApiError");

function serializeTask(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    projectName: row.project_name,
    title: row.title,
    description: row.description,
    status: row.status,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function assertProjectOwnership(projectId, userId) {
  const result = await pool.query("SELECT id FROM projects WHERE id = $1 AND owner_id = $2", [
    projectId,
    userId,
  ]);
  if (!result.rows[0]) throw new ApiError(404, "Project not found");
}

// GET /api/projects/:projectId/tasks?status=&search=
async function listTasksForProject(req, res, next) {
  try {
    await assertProjectOwnership(req.params.projectId, req.user.id);

    const { status, search } = req.query;
    const conditions = ["t.project_id = $1"];
    const params = [req.params.projectId];

    if (status) {
      params.push(status);
      conditions.push(`t.status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`t.title ILIKE $${params.length}`);
    }

    const result = await pool.query(
      `SELECT t.* FROM tasks t
       WHERE ${conditions.join(" AND ")}
       ORDER BY t.created_at DESC`,
      params
    );
    res.json({ tasks: result.rows.map(serializeTask) });
  } catch (err) {
    next(err);
  }
}

// GET /api/tasks?status=&search=  -- across all of the user's projects (for dashboard search)
async function listTasksForUser(req, res, next) {
  try {
    const { status, search } = req.query;
    const conditions = ["p.owner_id = $1"];
    const params = [req.user.id];

    if (status) {
      params.push(status);
      conditions.push(`t.status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`t.title ILIKE $${params.length}`);
    }

    const result = await pool.query(
      `SELECT t.*, p.name AS project_name FROM tasks t
       JOIN projects p ON p.id = t.project_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY t.updated_at DESC
       LIMIT 200`,
      params
    );
    res.json({ tasks: result.rows.map(serializeTask) });
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    await assertProjectOwnership(req.params.projectId, req.user.id);
    const { title, description = "", status = "todo", dueDate = null } = req.body;

    const result = await pool.query(
      `INSERT INTO tasks (project_id, title, description, status, due_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.params.projectId, title.trim(), description, status, dueDate]
    );

    await pool.query("UPDATE projects SET updated_at = now() WHERE id = $1", [req.params.projectId]);

    res.status(201).json({ task: serializeTask(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    await assertProjectOwnership(req.params.projectId, req.user.id);
    const { title, description, status, dueDate } = req.body;

    const existing = await pool.query("SELECT id FROM tasks WHERE id = $1 AND project_id = $2", [
      req.params.id,
      req.params.projectId,
    ]);
    if (!existing.rows[0]) throw new ApiError(404, "Task not found");

    const result = await pool.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           status = COALESCE($3, status),
           due_date = COALESCE($4, due_date),
           updated_at = now()
       WHERE id = $5 AND project_id = $6
       RETURNING *`,
      [title?.trim(), description, status, dueDate, req.params.id, req.params.projectId]
    );

    await pool.query("UPDATE projects SET updated_at = now() WHERE id = $1", [req.params.projectId]);

    res.json({ task: serializeTask(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    await assertProjectOwnership(req.params.projectId, req.user.id);
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND project_id = $2 RETURNING id",
      [req.params.id, req.params.projectId]
    );
    if (!result.rows[0]) throw new ApiError(404, "Task not found");
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTasksForProject,
  listTasksForUser,
  createTask,
  updateTask,
  deleteTask,
};
