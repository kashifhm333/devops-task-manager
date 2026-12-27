const User = require('../models/user.model');
const { buildTaskStats } = require('./task.service');
const ApiError = require('../utils/apiError');

const getUserProfile = async (userId) => {
  const [user, stats] = await Promise.all([
    User.findById(userId).select('-password'),
    buildTaskStats(userId),
  ]);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return {
    user: user.toJSON(),
    stats,
  };
};

const updateUserProfile = async (userId, payload) => {
  const { name, email, jobTitle, bio, currentPassword, newPassword } = payload;

  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (email !== undefined && email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: userId },
    });
    if (emailTaken) {
      throw new ApiError(409, 'Email address is already in use by another account.');
    }
    user.email = email.toLowerCase();
  }

  if (name !== undefined) user.name = name;
  if (jobTitle !== undefined) user.jobTitle = jobTitle || '';
  if (bio !== undefined) user.bio = bio || '';

  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, 'Current password is required to set a new password.');
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(401, 'Current password is incorrect.');
    }
    user.password = newPassword;
  }

  await user.save();
  return user.toJSON();
};

module.exports = { getUserProfile, updateUserProfile };

