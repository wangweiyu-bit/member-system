const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// 生成 JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// 注册
router.post('/register', async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: '请提供手机号和密码' });
    }

    const userExists = await User.findOne({ phone });
    if (userExists) {
      return res.status(400).json({ message: '该手机号已注册' });
    }

    const user = await User.create({ phone, password });

    res.status(201).json({
      message: '注册成功',
      token: generateToken(user._id),
      user: {
        id: user._id,
        phone: user.phone,
        memberLevel: user.memberLevel,
        status: user.status,
        profileCompleted: user.profileCompleted
      }
    });
  } catch (error) {
    res.status(500).json({ message: '注册失败', error: error.message });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: '手机号或密码错误' });
    }

    res.json({
      message: '登录成功',
      token: generateToken(user._id),
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        memberLevel: user.memberLevel,
        status: user.status,
        role: user.role,
        profileCompleted: user.profileCompleted
      }
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error: error.message });
  }
});

// 获取当前用户信息
router.get('/me', protect, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      phone: req.user.phone,
      name: req.user.name,
      email: req.user.email,
      avatar: req.user.avatar,
      memberLevel: req.user.memberLevel,
      status: req.user.status,
      role: req.user.role,
      profileCompleted: req.user.profileCompleted,
      rejectionReason: req.user.rejectionReason
    }
  });
});

module.exports = router;
