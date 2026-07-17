require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("./db");

const SALT_ROUNDS = 10;

const users = [
  {
    name: "Amir Yusuf",
    email: "amir@example.com",
    password: "Password123!",
  },
  {
    name: "Maya Okafor",
    email: "maya@example.com",
    password: "Password123!",
  },
  {
    name: "Daniel Mensah",
    email: "daniel@example.com",
    password: "Password123!",
  },
];

const projects = [
  {
    ownerEmail: "amir@example.com",
    name: "Website Refresh",
    description: "Landing pages, content updates, and release coordination.",
  },
  {
    ownerEmail: "amir@example.com",
    name: "Mobile App Launch",
    description: "Staging checks, app store prep, and rollout tasks.",
  },
  {
    ownerEmail: "maya@example.com",
    name: "Client Onboarding",
    description: "Forms, welcome flow, and internal handoff checklist.",
  },
  {
    ownerEmail: "daniel@example.com",
    name: "Quarterly Ops Review",
    description: "Metrics review, risks, and action items.",
  },
];

const tasks = [
  {
    projectName: "Website Refresh",
    title: "Rewrite hero copy",
    description: "Tighten messaging for the homepage banner.",
    status: "in_progress",
    dueDate: "2026-07-22",
  },
  {
    projectName: "Website Refresh",
    title: "QA responsive layouts",
    description: "Check tablet and mobile breakpoints.",
    status: "todo",
    dueDate: "2026-07-24",
  },
  {
    projectName: "Mobile App Launch",
    title: "Prepare release notes",
    description: "Summarize fixes and feature highlights.",
    status: "completed",
    dueDate: "2026-07-18",
  },
  {
    projectName: "Client Onboarding",
    title: "Draft welcome email",
    description: "Include setup steps and support contacts.",
    status: "todo",
    dueDate: "2026-07-21",
  },
  {
    projectName: "Quarterly Ops Review",
    title: "Collect KPI snapshots",
    description: "Pull the latest numbers from the reporting dashboard.",
    status: "in_progress",
    dueDate: "2026-07-23",
  },
];

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seeding is disabled in production.");
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set.");
  }

  const client = await pool.connect();
  try {
    console.log("Resetting demo data...");
    await client.query("BEGIN");
    await client.query("TRUNCATE TABLE tasks, projects, users RESTART IDENTITY CASCADE");

    const passwordHash = await bcrypt.hash("Password123!", SALT_ROUNDS);

    const userRows = [];
    for (const user of users) {
      const result = await client.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email`,
        [user.name, user.email, passwordHash]
      );
      userRows.push(result.rows[0]);
    }

    const projectRows = [];
    for (const project of projects) {
      const owner = userRows.find((row) => row.email === project.ownerEmail);
      const result = await client.query(
        `INSERT INTO projects (owner_id, name, description)
         VALUES ($1, $2, $3)
         RETURNING id, name`,
        [owner.id, project.name, project.description]
      );
      projectRows.push(result.rows[0]);
    }

    for (const task of tasks) {
      const project = projectRows.find((row) => row.name === task.projectName);
      await client.query(
        `INSERT INTO tasks (project_id, title, description, status, due_date)
         VALUES ($1, $2, $3, $4, $5)`,
        [project.id, task.title, task.description, task.status, task.dueDate]
      );
    }

    await client.query("COMMIT");
    console.log("Seed complete.");
    console.log("Demo accounts:");
    for (const user of users) {
      console.log(`- ${user.email} / Password123!`);
    }
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();