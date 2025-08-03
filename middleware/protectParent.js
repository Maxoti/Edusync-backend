// middleware/protectParent.js
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const protectParent = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);
    if (!user || user.role !== 'Parent') {
      return res.status(403).json({ message: 'Not authorized as parent' });
    }

    req.parent = user; // save parent info for route use
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = protectParent;
