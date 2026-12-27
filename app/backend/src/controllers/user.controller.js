const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/user.service');

const getProfile = asyncHandler(async (req, res) => {
  const result = await userService.getUserProfile(req.user._id);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

module.exports = { getProfile, updateProfile };

