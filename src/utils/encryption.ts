import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = 'your-secure-encryption-key';

export const encryptNote = (content: string, password: string = ''): string => {
  const key = password || ENCRYPTION_KEY;
  return CryptoJS.AES.encrypt(content, key).toString();
};

export const decryptNote = (encryptedContent: string, password: string = ''): string => {
  try {
    const key = password || ENCRYPTION_KEY;
    const bytes = CryptoJS.AES.decrypt(encryptedContent, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Decryption failed:', error);
    return '';
  }
};

export const hashPassword = (password: string): string => {
  return CryptoJS.SHA256(password).toString();
};

export const verifyPassword = (password: string, hash: string): boolean => {
  return CryptoJS.SHA256(password).toString() === hash;
};
