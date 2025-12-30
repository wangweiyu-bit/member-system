const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Content = require('../models/Content');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

// 获取待审核用户列表
router.get('/users/pending', protect, admin, async (req, res) => {
  try {
    const users = await User.find({ 
      status: 'pending',
      profileCompleted: true 
    }).select('-password').sort({ createdAt: -1 });
    
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

// 获取所有用户
router.get('/users', protect, admin, async (req, res) => {
  try {
    const { status, memberLevel } = req.query;
    let query = {};
    
    if (status) query.status = status;
    if (memberLevel) query.memberLevel = memberLevel;

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

// 审核用户
router.put('/users/:id/review', protect, admin, async (req, res) => {
  try {
    const { status, memberLevel, rejectionReason } = req.body;

    const updateData = { status };
    if (status === 'approved' && memberLevel) {
      updateData.memberLevel = memberLevel;
    }
    if (status === 'rejected' && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select('-password');

    res.json({ message: '审核完成', user });
  } catch (error) {
    res.status(500).json({ message: '审核失败', error: error.message });
  }
});

// 上传内容
router.post('/content', protect, admin, upload.single('file'), async (req, res) => {
  try {
    const { title, description, type, requiredLevel, category } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: '请上传文件' });
    }

    const content = await Content.create({
      title,
      description,
      type,
      fileUrl: `/uploads/${req.file.filename}`,
      requiredLevel: requiredLevel || 'basic',
      category: category || '未分类'
    });

    res.status(201).json({ message: '上传成功', content });
  } catch (error) {
    res.status(500).json({ message: '上传失败', error: error.message });
  }
});

// 更新内容
router.put('/content/:id', protect, admin, async (req, res) => {
  try {
    const { title, description, requiredLevel, category, isPublished } = req.body;

    const content = await Content.findByIdAndUpdate(
      req.params.id,
      { title, description, requiredLevel, category, isPublished },
      { new: true }
    );

    res.json({ message: '更新成功', content });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
});

// 删除内容
router.delete('/content/:id', protect, admin, async (req, res) => {
  try {
    await Content.findByIdAndDelete(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error) {
    res.status(500).json({ message: '删除失败', error: error.message });
  }
});

// 获取所有内容（管理员）
router.get('/content', protect, admin, async (req, res) => {
  try {
    const contents = await Content.find().sort({ createdAt: -1 });
    res.json({ contents });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

module.exports = router;
