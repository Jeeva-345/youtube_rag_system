/**
 * Global error handler middleware.
 * Catches all errors and returns structured JSON responses.
 */
const errorHandler = (err, req, res, _next) => {
  console.error(`❌ Error: ${err.message}`);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      messages,
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: "Duplicate Entry",
      message: "A resource with that identifier already exists",
    });
  }

  // Axios error (from Python service calls)
  if (err.isAxiosError) {
    const status = err.response?.status || 503;
    const detail = err.response?.data?.detail || err.message;
    return res.status(status).json({
      success: false,
      error: "Python Service Error",
      message: detail,
    });
  }

  // Default server error
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
