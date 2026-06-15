export const errorHandler = (err, req, res, next) => {
  console.error("[Global Error Handler]:", err);

  const statusCode = err.statusCode || res.statusCode !== 200 ? res.statusCode : 500;
  
  res.status(statusCode || 500).json({
    status: "error",
    message: err.message || "An unexpected internal server error occurred",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};
