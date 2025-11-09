const errorMiddleware = (err, req, res, next) => {
  console.error('Error details:', {
    name: err.name,
    message: err.message,
    stack: err.stack,
    errors: err.errors
  });

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const validationErrors = Object.entries(err.errors).map(([field, error]) => ({
      field,
      message: error.message,
      value: error.value,
      kind: error.kind
    }));

    console.log('Validation errors:', validationErrors);

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validationErrors,
      details: Object.keys(err.errors).map(key => `${key}: ${err.errors[key].message}`).join(', ')
    });
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: 'Duplicate field value entered',
      field: Object.keys(err.keyPattern)[0]
    });
  }

  // Handle cast errors
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid data format',
      field: err.path,
      value: err.value
    });
  }

  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? {
      stack: err.stack,
      details: err
    } : {}
  });
};

export default errorMiddleware;