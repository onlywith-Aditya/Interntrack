const express = require('express');
const controller = require('../controllers/applicationController');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

// A MongoDB ObjectId is exactly 24 hexadecimal characters.
// Checking it up front lets us answer 400 (bad request) instead of 404 or 500.
function validateId(req, res, next) {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
    return next(httpError(400, 'Invalid application id'));
  }
  next();
}

// Fixed paths must come BEFORE "/:id", otherwise Express would treat
// "due" and "stats" as an id.
router.get('/due', controller.getDueToday);
router.get('/stats', controller.getStats);

router.get('/', controller.listApplications);
router.post('/', controller.createApplication);

router.get('/:id', validateId, controller.getApplication);
router.put('/:id', validateId, controller.updateApplication);
router.delete('/:id', validateId, controller.deleteApplication);

module.exports = router;
