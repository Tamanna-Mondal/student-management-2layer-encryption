import CryptoJS from 'crypto-js';

// MUST match FRONTEND_ENCRYPTION_KEY in server/.env (or server default)
const DEFAULT_SHARED_KEY = 'SharedKey@Student#Portal$2024!!';
const FRONTEND_KEY = process.env.REACT_APP_ENCRYPTION_KEY || DEFAULT_SHARED_KEY;

console.log('[crypto] Frontend key active:', FRONTEND_KEY);

/** Encrypt a JSON object payload for sending to the backend */
export function encryptPayload(data: Record<string, unknown>): string {
  const jsonString = JSON.stringify(data);
  return CryptoJS.AES.encrypt(jsonString, FRONTEND_KEY).toString();
}

/** Decrypt a single field value received from the backend */
export function decryptField(encryptedValue: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedValue, FRONTEND_KEY);
    const result = bytes.toString(CryptoJS.enc.Utf8);
    return result || '[decryption error]';
  } catch {
    return '[decryption error]';
  }
}

/** Decrypt all string fields in a received object */
export function decryptStudentRecord(
  encryptedRecord: Record<string, string>
): Record<string, string> {
  const decrypted: Record<string, string> = {};
  for (const [key, value] of Object.entries(encryptedRecord)) {
    if (typeof value === 'string' && value.length > 0) {
      decrypted[key] = decryptField(value);
    } else {
      decrypted[key] = value;
    }
  }
  return decrypted;
}

/** Prepare a form payload: encrypt everything before sending to API */
export function prepareEncryptedPayload(formData: Record<string, unknown>): { encryptedData: string } {
  return { encryptedData: encryptPayload(formData) };
}
