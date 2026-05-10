import CryptoJS from 'crypto-js';

// Shared default key — MUST match REACT_APP_ENCRYPTION_KEY in client/.env
const DEFAULT_SHARED_KEY = 'SharedKey@Student#Portal$2024!!';

// Layer 2: Backend only (never sent to frontend)
const BACKEND_KEY = process.env.BACKEND_ENCRYPTION_KEY || 'BackendOnly@Secret#Key$2024!!!!';
// Layer 1: Shared with frontend for transit encryption
const FRONTEND_KEY = process.env.FRONTEND_ENCRYPTION_KEY || DEFAULT_SHARED_KEY;

// Debug log — confirms which key is active (remove after testing)
console.log('[crypto] FRONTEND_KEY active:', FRONTEND_KEY);
console.log('[crypto] BACKEND_KEY active:', BACKEND_KEY);

/** Decrypt data that was encrypted by the frontend (layer-1) */
export function decryptFromFrontend(encryptedData: string): string {
  const bytes = CryptoJS.AES.decrypt(encryptedData, FRONTEND_KEY);
  const result = bytes.toString(CryptoJS.enc.Utf8);
  if (!result) {
    console.error('[crypto] decryptFromFrontend produced empty string — KEY MISMATCH!');
    throw new Error('Failed to decrypt frontend data — check that FRONTEND_ENCRYPTION_KEY matches REACT_APP_ENCRYPTION_KEY');
  }
  return result;
}

/** Encrypt plaintext with backend key before storing in DB (layer-2) */
export function encryptForStorage(plainText: string): string {
  return CryptoJS.AES.encrypt(plainText, BACKEND_KEY).toString();
}

/** Decrypt backend-stored data (layer-2) to plaintext */
export function decryptFromStorage(encryptedData: string): string {
  const bytes = CryptoJS.AES.decrypt(encryptedData, BACKEND_KEY);
  const result = bytes.toString(CryptoJS.enc.Utf8);
  if (!result) throw new Error('Failed to decrypt storage data');
  return result;
}

/** Re-encrypt plaintext with frontend key to send to client (layer-1) */
export function encryptForFrontend(plainText: string): string {
  return CryptoJS.AES.encrypt(plainText, FRONTEND_KEY).toString();
}

export function processIncoming(encryptedPayload: string): string {
  return decryptFromFrontend(encryptedPayload);
}

export function processOutgoing(storedEncrypted: string): string {
  const plainText = decryptFromStorage(storedEncrypted);
  return encryptForFrontend(plainText);
}

export function encryptStudentForDB(studentData: Record<string, unknown>): Record<string, string> {
  const encrypted: Record<string, string> = {};
  for (const [key, value] of Object.entries(studentData)) {
    if (value !== null && value !== undefined) {
      encrypted[key] = encryptForStorage(String(value));
    }
  }
  return encrypted;
}

export function decryptStudentForClient(encryptedData: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(encryptedData)) {
    if (value) {
      result[key] = processOutgoing(value);
    }
  }
  return result;
}
