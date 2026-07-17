const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { signToken } = require("../utils/jwt");
const ApiError = require("../utils/ApiError");

const SALT_ROUNDS = 10;

function sanitizeUser(row) {
  return { id: row.id, name: row.name, email: row.email, createdAt: row.created_at };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
    if (existing.rows.length > 0) {
      throw new ApiError(409, "An account with that email already exists");
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    const user = sanitizeUser(result.rows[0]);
    const token = signToken({ sub: user.id, email: user.email, name: user.name });

    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      "SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1",
      [normalizedEmail]
    );
    const row = result.rows[0];
    if (!row) {
      throw new ApiError(401, "Invalid email or password");
    }

    const ok = await bcrypt.compare(password, row.password_hash);
    if (!ok) {
      throw new ApiError(401, "Invalid email or password");
    }

    const user = sanitizeUser(row);
    const token = signToken({ sub: user.id, email: user.email, name: user.name });

    res.json({ user, token });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, name, email, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rows[0]) throw new ApiError(404, "User not found");
    res.json({ user: sanitizeUser(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };
