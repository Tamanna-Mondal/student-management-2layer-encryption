import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import Student from '../models/Student';
import {
  decryptFromFrontend,
  encryptForStorage,
  decryptFromStorage,
  encryptForFrontend,
  encryptStudentForDB,
} from '../utils/crypto';

// Helper: parse the layer-1 encrypted payload from frontend
function parseEncryptedBody(body: { encryptedData: string }): Record<string, string> {
  const decrypted = decryptFromFrontend(body.encryptedData);
  return JSON.parse(decrypted);
}

// Helper: decrypt a student doc from DB and re-encrypt each field for frontend
function prepareStudentForClient(student: Record<string, unknown>) {
  const plain: Record<string, string> = {};
  const skipKeys = ['_id', '__v', 'createdAt', 'updatedAt', 'password'];

  for (const [key, value] of Object.entries(student)) {
    if (skipKeys.includes(key)) continue;
    if (typeof value === 'string') {
      try {
        // Decrypt from DB (layer-2), then re-encrypt with frontend key (layer-1)
        const plainText = decryptFromStorage(value);
        plain[key] = encryptForFrontend(plainText);
      } catch {
        plain[key] = encryptForFrontend('');
      }
    }
  }
  return plain;
}

// POST /api/register
export async function registerStudent(req: Request, res: Response): Promise<void> {
  try {
    const studentData = parseEncryptedBody(req.body);

    const { fullName, email, phone, dateOfBirth, gender, address, courseEnrolled, password } = studentData;

    // Validate required fields
    if (!fullName || !email || !phone || !dateOfBirth || !gender || !address || !courseEnrolled || !password) {
      res.status(400).json({ success: false, message: 'All fields are required' });
      return;
    }

    // Check if email already exists (need to check encrypted email in DB)
    // We encrypt the email the same way to find matches
    const encryptedEmail = encryptForStorage(email);
    
    // Since AES with same key+same plaintext produces different ciphertext (IV-based),
    // we must decrypt all emails to find a match — or use a deterministic approach:
    // Store a SHA256 hash of email as a lookup field
    const CryptoJS = await import('crypto-js');
    const emailHash = CryptoJS.SHA256(email).toString();
    
    console.log('[REGISTER] Email:', email);
    console.log('[REGISTER] emailHash:', emailHash);

    const existingStudent = await Student.findOne({ emailHash });
    if (existingStudent) {
      res.status(409).json({ success: false, message: 'Email already registered' });
      return;
    }

    // Hash password with bcrypt before AES encryption
    const hashedPassword = await bcrypt.hash(password, 12);

    // Encrypt all fields with backend key (layer-2) for DB storage
    const encryptedFields = encryptStudentForDB({
      fullName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      courseEnrolled,
      password: hashedPassword,
    });

    const student = new Student({ ...encryptedFields, emailHash });
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: { id: student._id },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Registration failed', error: String(error) });
  }
}

// GET /api/students
export async function getAllStudents(req: Request, res: Response): Promise<void> {
  try {
    const students = await Student.find({}, '-password -emailHash').lean();

    // Decrypt layer-2 from DB, re-encrypt with layer-1 for frontend
    const processedStudents = students.map((student) => ({
      id: student._id,
      ...prepareStudentForClient(student as Record<string, unknown>),
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
    }));

    res.json({ success: true, data: processedStudents });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch students' });
  }
}

// PUT /api/student/:id
export async function updateStudent(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const studentData = parseEncryptedBody(req.body);

    const { fullName, email, phone, dateOfBirth, gender, address, courseEnrolled, password } = studentData;

    const updatePayload: Record<string, string> = {};

    if (fullName)        updatePayload.fullName        = encryptForStorage(fullName);
    if (email)           updatePayload.email           = encryptForStorage(email);
    if (phone)           updatePayload.phone           = encryptForStorage(phone);
    if (dateOfBirth)     updatePayload.dateOfBirth     = encryptForStorage(dateOfBirth);
    if (gender)          updatePayload.gender          = encryptForStorage(gender);
    if (address)         updatePayload.address         = encryptForStorage(address);
    if (courseEnrolled)  updatePayload.courseEnrolled  = encryptForStorage(courseEnrolled);

    if (password && password.trim().length > 0) {
  console.log('[UPDATE] Updating password for student:', id);
  const hashedPassword = await bcrypt.hash(password, 12);
  updatePayload.password = encryptForStorage(hashedPassword);
} else {
  console.log('[UPDATE] Skipping password update (empty or not provided)');
}

    if (email) {
      const CryptoJS = await import('crypto-js');
      (updatePayload as Record<string, string>)['emailHash'] = CryptoJS.SHA256(email).toString();
    }

    const updated = await Student.findByIdAndUpdate(id, updatePayload, { new: true, select: '-password -emailHash' }).lean();

    if (!updated) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    const processedStudent = {
      id: updated._id,
      ...prepareStudentForClient(updated as Record<string, unknown>),
    };

    res.json({ success: true, message: 'Student updated', data: processedStudent });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ success: false, message: 'Update failed' });
  }
}

// DELETE /api/student/:id
export async function deleteStudent(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const deleted = await Student.findByIdAndDelete(id);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ success: false, message: 'Delete failed' });
  }
}

// POST /api/login
export async function loginStudent(req: Request, res: Response): Promise<void> {
  try {
    const { encryptedData } = req.body;
    const { email, password } = JSON.parse(decryptFromFrontend(encryptedData));

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password required' });
      return;
    }

    const CryptoJS = await import('crypto-js');
    const emailHash = CryptoJS.SHA256(email).toString();
    
    console.log('[LOGIN] Email from frontend:', email);
    console.log('[LOGIN] Generated emailHash:', emailHash);
    
    const student = await Student.findOne({ emailHash });
    console.log('[LOGIN] Student found:', !!student);
    
    if (!student) {
      console.log('[LOGIN] No student with this emailHash in DB');
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    // Decrypt stored password (layer-2 AES) to get the bcrypt hash
    const storedHashedPassword = decryptFromStorage(student.password);
    const passwordMatch = await bcrypt.compare(password, storedHashedPassword);

    if (!passwordMatch) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    // Return encrypted name for frontend display
    const decryptedName = decryptFromStorage(student.fullName);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: student._id,
        fullName: encryptForFrontend(decryptedName),
        email: encryptForFrontend(email),
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
}
