const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// 完善个人资料
router.put('/profile', protect, upload.single('avatar'), async (req, res) => {
  try {
    const { name, email, idCard, address } = req.body;
    
    const updateData = {
      name,
      email,
      idCard,
      address,
      profileCompleted: true
    };

    if (req.file) {
      updateData.avatar = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: '资料更新成功',
      user
    });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
});

// 获取个人资料
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

module.exports = router;
