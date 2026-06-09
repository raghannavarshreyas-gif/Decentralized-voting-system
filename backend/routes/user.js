const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_super_secret_key_2025_blockchain';

// Middleware to verify JWT token
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// @route   PUT api/user/profile
// @desc    Update user profile details
router.put('/profile', authMiddleware, async (req, res) => {
  const { name, dob, address, phone, aadhaar, walletAddress } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (dob) user.dob = dob;
    if (address) user.address = address;
    if (phone) user.phone = phone;
    if (walletAddress) user.walletAddress = walletAddress.toLowerCase();
    
    if (aadhaar) {
      // Mask Aadhaar before saving: XXXX-XXXX-1234
      const cleanAadhaar = aadhaar.replace(/[^0-9]/g, '');
      if (cleanAadhaar.length === 12) {
        user.aadhaar = `XXXX-XXXX-${cleanAadhaar.slice(-4)}`;
        // Also auto-promote status to REGISTERED if Aadhaar is verified
        if (user.votingStatus === 'NOT REGISTERED') {
          user.votingStatus = 'REGISTERED';
        }
      } else {
        user.aadhaar = aadhaar;
      }
    }

    await user.save();
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/user/change-password
// @desc    Change user password
router.post('/change-password', authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/user/toggle-2fa
// @desc    Toggle Two-Factor Authentication
router.post('/toggle-2fa', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.twoFactorEnabled = !user.twoFactorEnabled;
    await user.save();

    res.json({ twoFactorEnabled: user.twoFactorEnabled, message: `2FA ${user.twoFactorEnabled ? 'enabled' : 'disabled'}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/user/sessions
// @desc    Get active sessions
router.get('/sessions', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Add default session if empty
    if (user.activeSessions.length === 0) {
      user.activeSessions.push({
        sessionId: 'sess-current',
        device: 'Chrome browser on Windows',
        ip: '127.0.0.1',
        loginAt: new Date()
      });
      await user.save();
    }
    
    res.json(user.activeSessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/user/sessions/:sessionId
// @desc    Revoke an active session
router.delete('/sessions/:sessionId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.activeSessions = user.activeSessions.filter(s => s.sessionId !== req.params.sessionId);
    await user.save();

    res.json({ message: 'Session revoked successfully', sessions: user.activeSessions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/user/gdpr-download
// @desc    Export GDPR user data
router.get('/gdpr-download', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -secretKeyEncrypted');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const gdprData = {
      exportDate: new Date(),
      profile: {
        name: user.name,
        email: user.email,
        role: user.role,
        voterId: user.voterId,
        walletAddress: user.walletAddress,
        dob: user.dob,
        phone: user.phone,
        address: user.address,
        aadhaar: user.aadhaar,
        votingStatus: user.votingStatus,
        twoFactorEnabled: user.twoFactorEnabled,
        createdAt: user.createdAt
      }
    };

    res.json(gdprData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = {
  router,
  authMiddleware
};
