const express = require('express');
const router = express.Router();
const Content = require('../models/Content');
const { protect, checkMemberLevel } = require('../middleware/auth');

// 获取内容列表（根据用户等级过滤）
router.get('/', protect, async (req, res) => {
  try {
    const { category, type } = req.query;
    const levels = { basic: 1, silver: 2, gold: 3, platinum: 4 };
    const userLevel = levels[req.user.memberLevel] || 0;

    let query = { isPublished: true };
    
    if (category) query.category = category;
    if (type) query.type = type;

    const contents = await Content.find(query).sort({ createdAt: -1 });

    // 过滤用户可访问的内容
    const accessibleContents = contents.map(content => {
      const requiredLevel = levels[content.requiredLevel] || 0;
      const hasAccess = req.user.role === 'admin' || 
                       (req.user.status === 'approved' && userLevel >= requiredLevel);

      return {
        ...content.toObject(),
        hasAccess,
        locked: !hasAccess
      };
    });

    res.json({ contents: accessibleContents });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

// 获取单个内容详情
router.get('/:id', protect, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({ message: '内容不存在' });
    }

    const levels = { basic: 1, silver: 2, gold: 3, platinum: 4 };
    const userLevel = levels[req.user.memberLevel] || 0;
    const requiredLevel = levels[content.requiredLevel] || 0;

    const hasAccess = req.user.role === 'admin' || 
                     (req.user.status === 'approved' && userLevel >= requiredLevel);

    if (!hasAccess) {
      return res.status(403).json({ 
        message: '权限不足',
        requiredLevel: content.requiredLevel 
      });
    }

    // 增加浏览次数
    content.views += 1;
    await content.save();

    res.json({ content });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

// 获取分类列表
router.get('/categories/list', protect, async (req, res) => {
  try {
    const categories = await Content.distinct('category');
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: '获取失败', error: error.message });
  }
});

module.exports = router;
