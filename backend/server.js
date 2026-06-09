require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend
app.use(cors({
  origin: '*', // For development flexibility
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Mongoose Connection
const mongoURI = process.env.MONGO_URI;
if (mongoURI) {
  mongoose.connect(mongoURI)
    .then(() => {
      console.log('MongoDB connected successfully.');
      seedDefaultUsers();
    })
    .catch(err => {
      console.error('MongoDB connection error:', err.message);
      console.log('Running on Mock JSON Database fallback.');
      seedDefaultUsersMock();
    });
} else {
  console.log('No MONGO_URI specified. Running on Mock JSON Database fallback.');
  // Initialize mock file seeding
  seedDefaultUsersMock();
}

// Import models for seeding
const User = require('./models/User');

// Seeding Default Credentials
async function seedDefaultUsers() {
  try {
    const demoUsers = [
      { name: 'Admin User', email: 'admin@votesecure.io', password: 'VoteSecure@2025', role: 'ADMIN' },
      { name: 'Alice Voter', email: 'alice@voter.io', password: 'Alice#2025', role: 'VOTER' },
      { name: 'Bob Voter', email: 'bob@voter.io', password: 'Bob#2025', role: 'VOTER' }
    ];

    for (const u of demoUsers) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(u.password, salt);
        const newUser = new User({
          name: u.name,
          email: u.email,
          password: hashedPassword,
          role: u.role,
          votingStatus: u.role === 'VOTER' ? 'REGISTERED' : 'NOT REGISTERED'
        });
        await newUser.save();
        console.log(`Seeded user: ${u.email}`);
      }
    }
  } catch (err) {
    console.error('Error seeding users in MongoDB:', err);
  }
}

function seedDefaultUsersMock() {
  try {
    const mockDb = require('./utils/mockDb');
    const demoUsers = [
      { name: 'Admin User', email: 'admin@votesecure.io', password: 'VoteSecure@2025', role: 'ADMIN' },
      { name: 'Alice Voter', email: 'alice@voter.io', password: 'Alice#2025', role: 'VOTER' },
      { name: 'Bob Voter', email: 'bob@voter.io', password: 'Bob#2025', role: 'VOTER' }
    ];

    const users = mockDb.getUsers();
    let updated = false;

    for (const u of demoUsers) {
      const exists = users.find(usr => usr.email.toLowerCase() === u.email.toLowerCase());
      if (!exists) {
        // Hashing for mock auth validation
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(u.password, salt);
        
        // Generate voter details for voters immediately
        let voterId = '';
        let secretKeyEncrypted = '';
        let voterIdGenerated = false;
        let votingStatus = 'NOT REGISTERED';

        if (u.role === 'VOTER') {
          // Pre-generate credentials to make them immediately viewable/usable
          const rh = (len) => [...Array(len)].map(() => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase();
          const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
          let suffix = '';
          for (let i = 0; i < 6; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
          
          voterId = `VTR-${suffix}-2025`;
          const secretKey = `SK-${rh(8)}-${rh(4)}-${rh(4)}`;
          const { encrypt } = require('./utils/crypto');
          secretKeyEncrypted = encrypt(secretKey);
          voterIdGenerated = true;
          votingStatus = 'REGISTERED';
        }

        const newUser = {
          _id: 'user_' + u.email.split('@')[0],
          id: 'user_' + u.email.split('@')[0],
          name: u.name,
          email: u.email,
          password: hashedPassword,
          role: u.role,
          voterId,
          secretKeyEncrypted,
          voterIdGenerated,
          votingStatus,
          dob: u.role === 'VOTER' ? '2000-01-01' : '',
          address: u.role === 'VOTER' ? '123 Voter Lane, New Delhi' : '',
          phone: u.role === 'VOTER' ? '9876543210' : '',
          aadhaar: u.role === 'VOTER' ? 'XXXX-XXXX-1234' : '',
          twoFactorEnabled: false,
          activeSessions: [],
          createdAt: new Date()
        };

        users.push(newUser);
        updated = true;
        console.log(`Seeded mock user: ${u.email}`);
      }
    }

    if (updated) {
      mockDb.saveUsers(users);
    }
  } catch (err) {
    console.error('Error seeding mock users:', err);
  }
}

// Routes
const authRouter = require('./routes/auth');
const userRouter = require('./routes/user').router;

app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'VoteSecure API is active.' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Express Server running on port ${PORT}`);
});
