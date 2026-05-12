export function validateRequest(schema, target = 'body') {
  return (req, res, next) => {
    try {
      const result = schema.parse(req[target])
      req[target] = result
      next()
    } catch (err) {
      return res.status(400).json({
        error: 'validation_error',
        details: err.errors || err.message
      })
    }
  }
}
