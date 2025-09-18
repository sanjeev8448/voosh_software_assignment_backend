const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err)

  // Default error response
  let status = 500
  let message = 'Internal Server Error'
  let details = undefined

  // Handle specific error types
  if (err.name === 'ValidationError') {
    status = 400
    message = 'Validation Error'
    details = err.message
  } else if (err.name === 'UnauthorizedError') {
    status = 401
    message = 'Unauthorized'
  } else if (err.name === 'ForbiddenError') {
    status = 403
    message = 'Forbidden'
  } else if (err.status) {
    status = err.status
    message = err.message
  }

  // Log error for monitoring
  console.error(`Error ${status}: ${message}`, {
    url: req.url,
    method: req.method,
    userAgent: req.get('User-Agent'),
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  })

  res.status(status).json({
    error: message,
    message: details || message,
    timestamp: new Date().toISOString(),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
}

export default errorHandler