const express = require('express');
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { updateProfileValidation } = require('../utils/validators');

const router = express.Router();

router.use(protect);

router
  .route('/profile')
  .get(userController.getProfile)
  .put(updateProfileValidation, validate, userController.updateProfile);

module.exports = router;

