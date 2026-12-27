const asyncHandler = require('../utils/asyncHandler');
const taskService = require('../services/task.service');

const getTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.user._id, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    data: { task },
  });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: { task },
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.user._id, req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    data: { task },
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
  });
});

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};

