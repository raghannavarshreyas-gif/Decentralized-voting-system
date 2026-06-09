const crypto = require('crypto');
const ALGO = 'aes-256-cbc';

// Ensure we have a valid 32-byte (64 hex characters) key for AES-256
let hexKey = process.env.VOTER_ENCRYPTION_SECRET;
if (!hexKey || hexKey.length !== 64) {
  console.warn("WARNING: VOTER_ENCRYPTION_SECRET is missing or invalid (must be 64 hex chars). Using development fallback.");
  // Fallback: 32-byte key represented as 64 hex chars: "voteSecure_AES_KEY_32chars_here!" -> hex
  hexKey = Buffer.from("voteSecure_AES_KEY_32chars_here!").toString('hex');
}

const KEY = Buffer.from(hexKey, 'hex');

function encrypt(text) {
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGO, KEY, iv);
    return iv.toString('hex') + ':' + 
      Buffer.concat([cipher.update(text), cipher.final()]).toString('hex');
  } catch (error) {
    console.error("Encryption failed:", error);
    return "";
  }
}

function decrypt(data) {
  try {
    if (!data || !data.includes(':')) return "";
    const [ivHex, enc] = data.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
    return Buffer.concat([decipher.update(Buffer.from(enc, 'hex')), decipher.final()]).toString();
  } catch (error) {
    console.error("Decryption failed:", error);
    return "";
  }
}

module.exports = {
  encrypt,
  decrypt
};
