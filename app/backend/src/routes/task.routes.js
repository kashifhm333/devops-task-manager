const express = require('express');
const taskController = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createTaskValidation,
  updateTaskValidation,
  taskIdValidation,
  listTasksValidation,
} = require('../utils/validators');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(listTasksValidation, validate, taskController.getTasks)
  .post(createTaskValidation, validate, taskController.createTask);

router
  .route('/:id')
  .get(taskIdValidation, validate, taskController.getTask)
  .put(updateTaskValidation, validate, taskController.updateTask)
  .delete(taskIdValidation, validate, taskController.deleteTask);

module.exports = router;

