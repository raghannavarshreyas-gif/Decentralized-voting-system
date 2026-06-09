const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');
const User = require('../models/User');
const { encrypt, decrypt } = require('../utils/crypto');
const { sendCredentialsEmail, sendWelcomeBackEmail } = require('../utils/mailer');

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_super_secret_key_2025_blockchain';

// Temporary store for MetaMask login nonces
const nonces = {};

// Voter ID / Secret Key Generation Helpers
function generateVoterID(userId) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `VTR-${suffix}-${new Date().getFullYear()}`;
}

function generateSecretKey() {
  const rh = (len) => [...Array(len)].map(() =>
    Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase();
  return `SK-${rh(8)}-${rh(4)}-${rh(4)}`;
}

// @route   POST api/auth/register
// @desc    Register a new user
router.post('/register', async (req, res) => {
  const { name, email, password, role, aadhaar, dob, address, phone } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'VOTER',
      dob: dob || '',
      address: address || '',
      phone: phone || '',
      aadhaar: aadhaar ? `XXXX-XXXX-${aadhaar.slice(-4)}` : ''
    });

    await user.save();

    // Auto-generate credentials on register/first login
    const voterId = generateVoterID(user._id.toString());
    const secretKey = generateSecretKey();
    user.voterId = voterId;
    user.secretKeyEncrypted = encrypt(secretKey);
    user.voterIdGenerated = true;
    user.votingStatus = 'REGISTERED'; // Set as registered initially for demo purposes
    await user.save();

    // Send credentials email in background
    sendCredentialsEmail(email, user.name, voterId, secretKey);

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        voterId: user.voterId,
        secretKey, // Return plaintext once during registration
        votingStatus: user.votingStatus
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/auth/login
// @desc    Traditional email + password login
router.post('/login', async (req, res) => {
  const { email, password, voterId } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Verify Voter ID / Admin ID matches
    if (user.voterId && user.voterId.trim() !== (voterId || '').trim()) {
      const idLabel = user.role === 'ADMIN' ? 'Admin ID' : 'Voter ID';
      return res.status(400).json({ message: `Invalid ${idLabel}` });
    }

    // Generate credentials if not already done
    let plaintextSecretKey = '';
    if (!user.voterIdGenerated) {
      const voterId = generateVoterID(user._id.toString());
      plaintextSecretKey = generateSecretKey();
      user.voterId = voterId;
      user.secretKeyEncrypted = encrypt(plaintextSecretKey);
      user.voterIdGenerated = true;
      user.votingStatus = 'REGISTERED';
      await user.save();
    } else {
      plaintextSecretKey = decrypt(user.secretKeyEncrypted);
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    // Send welcome back email alert in background
    sendWelcomeBackEmail(email, user.name, user.voterId);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        voterId: user.voterId,
        secretKey: plaintextSecretKey,
        votingStatus: user.votingStatus,
        aadhaar: user.aadhaar,
        dob: user.dob,
        phone: user.phone,
        address: user.address,
        twoFactorEnabled: user.twoFactorEnabled
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/auth/google
// @desc    Google OAuth login (Verify registration & return details for login)
router.post('/google', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: 'This Gmail address is not registered. Please register with Aadhaar first.',
        unregistered: true
      });
    }

    res.json({
      success: true,
      message: 'Gmail verified successfully.',
      email: user.email,
      voterId: user.voterId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/auth/github
// @desc    GitHub OAuth login
router.post('/github', async (req, res) => {
  const { email, name } = req.body;
  try {
    let user = await User.findOne({ email });
    let createdNew = false;
    if (!user) {
      createdNew = true;
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(Math.random().toString(36), salt);
      user = new User({
        name: name || email.split('@')[0],
        email,
        password: hashedPassword,
        role: 'VOTER'
      });
      await user.save();
    }

    let plaintextSecretKey = '';
    if (!user.voterIdGenerated || createdNew) {
      const voterId = generateVoterID(user._id.toString());
      plaintextSecretKey = generateSecretKey();
      user.voterId = voterId;
      user.secretKeyEncrypted = encrypt(plaintextSecretKey);
      user.voterIdGenerated = true;
      user.votingStatus = 'REGISTERED';
      await user.save();

      // Send credentials email in background so user has their keys in their inbox
      sendCredentialsEmail(email, user.name, user.voterId, plaintextSecretKey);
    } else {
      plaintextSecretKey = decrypt(user.secretKeyEncrypted);
    }

    // Send welcome back email alert in background
    sendWelcomeBackEmail(email, user.name, user.voterId);

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        voterId: user.voterId,
        secretKey: plaintextSecretKey,
        votingStatus: user.votingStatus
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/auth/metamask/nonce/:address
// @desc    Get a signing nonce for MetaMask login
router.get('/metamask/nonce/:address', (req, res) => {
  const address = req.params.address.toLowerCase();
  const nonce = `Sign this message to verify your wallet ownership: Nonce-${Math.floor(Math.random() * 1000000)}`;
  nonces[address] = nonce;
  res.json({ nonce });
});

// @route   POST api/auth/metamask/login
// @desc    MetaMask signature login
router.post('/metamask/login', async (req, res) => {
  const { address, signature } = req.body;
  try {
    const lowerAddress = address.toLowerCase();
    const nonce = nonces[lowerAddress];
    
    if (!nonce) {
      return res.status(400).json({ message: 'Nonce expired or not found. Try again.' });
    }

    // Recover address from signature
    const recoveredAddress = ethers.verifyMessage(nonce, signature);
    
    if (recoveredAddress.toLowerCase() !== lowerAddress) {
      return res.status(400).json({ message: 'Signature verification failed' });
    }

    // Clear nonce
    delete nonces[lowerAddress];

    // Find user by walletAddress or check if they exist by email/mock
    let user = await User.findOne({ walletAddress: lowerAddress });
    let createdNew = false;
    
    if (!user) {
      createdNew = true;
      // If user doesn't exist, create a mock voter account linked to this wallet
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(Math.random().toString(36), salt);
      user = new User({
        name: `Web3 User (${lowerAddress.slice(0, 6)}...${lowerAddress.slice(-4)})`,
        email: `${lowerAddress}@votesecure.eth`,
        password: hashedPassword,
        walletAddress: lowerAddress,
        role: 'VOTER'
      });
      await user.save();
    }

    let plaintextSecretKey = '';
    if (!user.voterIdGenerated || createdNew) {
      const voterId = generateVoterID(user._id.toString());
      plaintextSecretKey = generateSecretKey();
      user.voterId = voterId;
      user.secretKeyEncrypted = encrypt(plaintextSecretKey);
      user.voterIdGenerated = true;
      user.votingStatus = 'REGISTERED';
      await user.save();
    } else {
      plaintextSecretKey = decrypt(user.secretKeyEncrypted);
    }

    // Send welcome back email alert in background if email is not a mock eth address
    if (user.email && !user.email.endsWith('@votesecure.eth')) {
      sendWelcomeBackEmail(user.email, user.name, user.voterId);
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        voterId: user.voterId,
        secretKey: plaintextSecretKey,
        votingStatus: user.votingStatus
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
