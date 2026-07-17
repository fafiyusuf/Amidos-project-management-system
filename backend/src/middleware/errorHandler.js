const ApiError = require("../utils/ApiError");

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let { statusCode, message, details } = err;

  // Postgres-specific error mapping for friendlier messages
  if (err.code === "23505") {
    statusCode = 409;
    message = "A record with that value already exists";
  } else if (err.code === "23503") {
    statusCode = 409;
    message = "Related record not found";
  } else if (err.code === "22P02") {
    statusCode = 400;
    message = "Invalid identifier format";
  }

  if (!statusCode) statusCode = 500;
  if (!message) message = "Internal server error";

  if (process.env.NODE_ENV !== "test") {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  res.status(statusCode).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
}

module.exports = { notFound, errorHandler, ApiError };
