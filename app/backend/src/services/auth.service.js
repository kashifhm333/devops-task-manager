const User = require('../models/user.model');
const ApiError = require('../utils/apiError');
const { signToken } = require('../utils/jwt');

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
  });

  const token = signToken({ id: user._id.toString() });

  return {
    token,
    user: user.toJSON(),
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken({ id: user._id.toString() });

  return {
    token,
    user: user.toJSON(),
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return user.toJSON();
};

module.exports = { registerUser, loginUser, getCurrentUser };

