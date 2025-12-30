const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 验证 token
exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: '未授权，请先登录' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ message: '用户不存在' });
    }

    next();
  } catch (error) {
    res.status(401).json({ message: 'Token 无效或已过期' });
  }
};

// 验证管理员权限
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: '需要管理员权限' });
  }
};

// 验证会员等级
exports.checkMemberLevel = (requiredLevel) => {
  const levels = { basic: 1, silver: 2, gold: 3, platinum: 4 };
  
  return (req, res, next) => {
    if (req.user.role === 'admin') {
      return next();
    }

    if (req.user.status !== 'approved') {
      return res.status(403).json({ message: '账号未通过审核' });
    }

    const userLevel = levels[req.user.memberLevel] || 0;
    const required = levels[requiredLevel] || 0;

    if (userLevel >= required) {
      next();
    } else {
      res.status(403).json({ message: `需要 ${requiredLevel} 及以上会员等级` });
    }
  };
};
