const notFoundMiddleware = (req, res, next) => {
  res.status(404);

  next(new Error(`Route Not Found: ${req.originalUrl}`));
};

module.exports = notFoundMiddleware;