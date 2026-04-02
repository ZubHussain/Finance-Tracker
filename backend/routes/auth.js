const express = require('express');
const router = express.Router();

// Simple mock auth - returns role info
// In production, this would validate credentials against DB
router.post('/login', (req, res) => {
  const { role } = req.body;
  const validRoles = ['admin', 'viewer'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role' });
  }
  res.json({
    success: true,
    data: {
      role,
      name: role === 'admin' ? 'Admin User' : 'Viewer User',
      permissions: role === 'admin'
        ? ['read', 'create', 'update', 'delete']
        : ['read'],
    },
  });
});

module.exports = router;