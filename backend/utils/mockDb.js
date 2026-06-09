const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data folder and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
}

const readData = (filePath) => {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading mock data:', err);
    return [];
  }
};

const writeData = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing mock data:', err);
  }
};

module.exports = {
  // User mock operations
  getUsers: () => readData(USERS_FILE),
  saveUsers: (users) => writeData(USERS_FILE, users),
  
  findUserByEmail: (email) => {
    const users = readData(USERS_FILE);
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  
  findUserById: (id) => {
    const users = readData(USERS_FILE);
    return users.find(u => u._id === id || u.id === id);
  },
  
  findUserByWallet: (wallet) => {
    const users = readData(USERS_FILE);
    return users.find(u => u.walletAddress && u.walletAddress.toLowerCase() === wallet.toLowerCase());
  },
  
  addUser: (user) => {
    const users = readData(USERS_FILE);
    if (!user._id) user._id = 'user_' + Date.now() + Math.random().toString(36).slice(2, 6);
    user.id = user._id;
    users.push(user);
    writeData(USERS_FILE, users);
    return user;
  },
  
  updateUser: (id, updates) => {
    const users = readData(USERS_FILE);
    const index = users.findIndex(u => u._id === id || u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates, updatedAt: new Date() };
      writeData(USERS_FILE, users);
      return users[index];
    }
    return null;
  }
};
