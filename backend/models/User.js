const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['VOTER', 'ADMIN'], 
    default: 'VOTER' 
  },
  walletAddress: { type: String, default: '' },
  voterId: { type: String, default: '' },
  secretKeyEncrypted: { type: String, default: '' },
  voterIdGenerated: { type: Boolean, default: false },
  dob: { type: String, default: '' },
  address: { type: String, default: '' },
  phone: { type: String, default: '' },
  aadhaar: { type: String, default: '' },
  votingStatus: { 
    type: String, 
    enum: ['NOT REGISTERED', 'REGISTERED', 'VOTED'], 
    default: 'NOT REGISTERED' 
  },
  twoFactorEnabled: { type: Boolean, default: false },
  activeSessions: [{
    sessionId: { type: String },
    device: { type: String },
    ip: { type: String },
    loginAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model('User', UserSchema);
const mockDb = require('../utils/mockDb');

const isConnected = () => mongoose.connection.readyState === 1;

class UserMock {
  constructor(data) {
    Object.assign(this, data);
    if (!this.activeSessions) this.activeSessions = [];
    if (!this.createdAt) this.createdAt = new Date();
  }

  async save() {
    if (isConnected()) {
      const mongoInstance = new UserModel(this);
      const saved = await mongoInstance.save();
      Object.assign(this, saved.toObject());
      return this;
    } else {
      if (this._id || this.id) {
        const id = this._id || this.id;
        const updated = mockDb.updateUser(id, this);
        Object.assign(this, updated);
        return this;
      } else {
        const added = mockDb.addUser(this);
        Object.assign(this, added);
        return this;
      }
    }
  }
}

// Attach static methods to the wrapper class
const UserWrapper = function(data) {
  if (isConnected()) {
    return new UserModel(data);
  }
  return new UserMock(data);
};

UserWrapper.findOne = async function(query) {
  if (isConnected()) {
    return UserModel.findOne(query);
  }
  const users = mockDb.getUsers();
  if (query.email) {
    const found = users.find(u => u.email.toLowerCase() === query.email.toLowerCase());
    return found ? new UserMock(found) : null;
  }
  if (query.walletAddress) {
    const found = users.find(u => u.walletAddress && u.walletAddress.toLowerCase() === query.walletAddress.toLowerCase());
    return found ? new UserMock(found) : null;
  }
  return null;
};

UserWrapper.findById = async function(id) {
  if (isConnected()) {
    return UserModel.findById(id);
  }
  const found = mockDb.findUserById(id);
  return found ? new UserMock(found) : null;
};

UserWrapper.find = async function(query) {
  if (isConnected()) {
    return UserModel.find(query);
  }
  const users = mockDb.getUsers();
  return users.map(u => new UserMock(u));
};

module.exports = UserWrapper;
