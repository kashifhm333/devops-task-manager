const mongoose = require('mongoose');
const Task = require('../models/task.model');
const ApiError = require('../utils/apiError');
const { escapeRegex } = require('../utils/sanitize');

const buildTaskStats = async (ownerId) => {
  const ownerObjectId = new mongoose.Types.ObjectId(ownerId);
  const now = new Date();

  const [statusAgg, priorityAgg, overdueCount] = await Promise.all([
    Task.aggregate([
      { $match: { owner: ownerObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { owner: ownerObjectId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.countDocuments({
      owner: ownerObjectId,
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $lt: now },
    }),
  ]);

  const byStatus = {
    Todo: 0,
    'In Progress': 0,
    Completed: 0,
  };
  for (const item of statusAgg) {
    if (Object.prototype.hasOwnProperty.call(byStatus, item._id)) {
      byStatus[item._id] = item.count;
    }
  }

  const byPriority = {
    Low: 0,
    Medium: 0,
    High: 0,
  };
  for (const item of priorityAgg) {
    if (Object.prototype.hasOwnProperty.call(byPriority, item._id)) {
      byPriority[item._id] = item.count;
    }
  }

  const total = byStatus.Todo + byStatus['In Progress'] + byStatus.Completed;

  return {
    total,
    todo: byStatus.Todo,
    inProgress: byStatus['In Progress'],
    completed: byStatus.Completed,
    overdue: overdueCount,
    completionRate: total > 0 ? Math.round((byStatus.Completed / total) * 100) : 0,
    byStatus,
    byPriority,
  };
};

const listTasks = async (ownerId, queryParams) => {
  const {
    status,
    priority,
    search,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc',
  } = queryParams;

  const filter = { owner: ownerId };

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (search) {
    const safePattern = escapeRegex(search);
    filter.$or = [
      { title: { $regex: safePattern, $options: 'i' } },
      { description: { $regex: safePattern, $options: 'i' } },
    ];
  }

  const sortOrder = order === 'asc' ? 1 : -1;
  const sort = { [sortBy]: sortOrder };

  const numericPage = Math.max(1, parseInt(page, 10) || 1);
  const numericLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (numericPage - 1) * numericLimit;

  const [tasks, totalItems, stats] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(numericLimit),
    Task.countDocuments(filter),
    buildTaskStats(ownerId),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / numericLimit));

  return {
    tasks,
    stats,
    pagination: {
      page: numericPage,
      limit: numericLimit,
      totalItems,
      totalPages,
      hasNextPage: numericPage < totalPages,
      hasPrevPage: numericPage > 1,
    },
  };
};

const getTaskById = async (ownerId, taskId) => {
  const task = await Task.findOne({ _id: taskId, owner: ownerId });
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  return task;
};

const createTask = async (ownerId, payload) => {
  const taskData = {
    title: payload.title,
    description: payload.description || '',
    status: payload.status || 'Todo',
    priority: payload.priority || 'Medium',
    dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
    owner: ownerId,
  };

  const task = await Task.create(taskData);
  return task;
};

const updateTask = async (ownerId, taskId, payload) => {
  const task = await Task.findOne({ _id: taskId, owner: ownerId });
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  if (payload.title !== undefined) task.title = payload.title;
  if (payload.description !== undefined) task.description = payload.description || '';
  if (payload.status !== undefined) task.status = payload.status;
  if (payload.priority !== undefined) task.priority = payload.priority;
  if (payload.dueDate !== undefined) {
    task.dueDate = payload.dueDate ? new Date(payload.dueDate) : null;
  }

  await task.save();
  return task;
};

const deleteTask = async (ownerId, taskId) => {
  const task = await Task.findOneAndDelete({ _id: taskId, owner: ownerId });
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  return task;
};

module.exports = {
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  buildTaskStats,
};

