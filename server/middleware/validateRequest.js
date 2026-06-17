/**
 * Request validation middleware.
 * Validates required fields in request body.
 */

/**
 * Create a validation middleware for required body fields.
 * @param {string[]} requiredFields - Array of required field names
 * @returns {Function} Express middleware
 */
const validateRequest = (requiredFields) => {
  return (req, res, next) => {
    const missing = [];

    for (const field of requiredFields) {
      if (req.body[field] === undefined || req.body[field] === null || req.body[field] === "") {
        missing.push(field);
      }
    }

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
        fields: missing,
      });
    }

    next();
  };
};

/**
 * Validate YouTube URL format.
 */
const validateYouTubeUrl = (req, res, next) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({
      success: false,
      error: "URL is required",
    });
  }

  const youtubeRegex =
    /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|v\/)|youtu\.be\/)[a-zA-Z0-9_-]{11}/;

  if (!youtubeRegex.test(url)) {
    return res.status(400).json({
      success: false,
      error: "Invalid YouTube URL format",
    });
  }

  next();
};

module.exports = { validateRequest, validateYouTubeUrl };
