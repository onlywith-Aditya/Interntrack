/**
 * Central error handler. Every route passes errors here with next(err),
 * so all error responses share one shape: { error: "message" }.
 * Express knows this is an error handler because it takes 4 arguments.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Mongoose schema validation failed (missing field, bad enum, future date...)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    return res.status(400).json({ error: message });
  }

  // A value could not be converted to the right type (e.g. stipend: "abc")
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // Body was not valid JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }

  // Errors we created ourselves with a status code (e.g. 404 not found)
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // Anything else is unexpected: log it, but don't leak details to the client
  console.error(err);
  return res.status(500).json({ error: 'Something went wrong on the server' });
}

/** Creates an Error carrying an HTTP status, for use with next(). */
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = { errorHandler, httpError };
