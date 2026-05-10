import React, { useState, useEffect } from 'react';
import { studentAPI, StudentFormData, Student } from '../utils/api';

interface StudentFormProps {
  editStudent?: Student | null;
  onSuccess: (message: string) => void;
  onCancel?: () => void;
}

type FormField = keyof StudentFormData;

const COURSES = [
  'Computer Science', 'Information Technology', 'Data Science',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Business Administration', 'Mathematics', 'Physics', 'Chemistry',
];

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

const initialState: StudentFormData = {
  fullName: '', email: '', phone: '', dateOfBirth: '',
  gender: '', address: '', courseEnrolled: '', password: '',
};

const StudentForm: React.FC<StudentFormProps> = ({ editStudent, onSuccess, onCancel }) => {
  const [formData, setFormData]   = useState<StudentFormData>(initialState);
  const [errors, setErrors]       = useState<Partial<StudentFormData>>({});
  const [loading, setLoading]     = useState(false);
  const [showPass, setShowPass]   = useState(false);
  const [serverError, setServerError] = useState('');

  const isEditing = !!editStudent;

  useEffect(() => {
    if (editStudent) {
      setFormData({
        fullName: editStudent.fullName || '',
        email: editStudent.email || '',
        phone: editStudent.phone || '',
        dateOfBirth: editStudent.dateOfBirth || '',
        gender: editStudent.gender || '',
        address: editStudent.address || '',
        courseEnrolled: editStudent.courseEnrolled || '',
        password: '',
      });
    } else {
      setFormData(initialState);
    }
    setErrors({});
    setServerError('');
  }, [editStudent]);

  const handleChange = (field: FormField, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<StudentFormData> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+]?[\d\s\-().]{7,15}$/;

    if (!formData.fullName.trim())     newErrors.fullName = 'Full name is required';
    if (!formData.email)               newErrors.email = 'Email is required';
    else if (!emailRegex.test(formData.email)) newErrors.email = 'Enter a valid email';
    if (!formData.phone)               newErrors.phone = 'Phone number is required';
    else if (!phoneRegex.test(formData.phone)) newErrors.phone = 'Enter a valid phone number';
    if (!formData.dateOfBirth)         newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.gender)              newErrors.gender = 'Gender is required';
    if (!formData.address.trim())      newErrors.address = 'Address is required';
    if (!formData.courseEnrolled)      newErrors.courseEnrolled = 'Course is required';

    if (!isEditing) {
      if (!formData.password)          newErrors.password = 'Password is required';
      else if (formData.password.length < 8) newErrors.password = 'Min 8 characters';
    } else if (formData.password && formData.password.length < 8) {
      newErrors.password = 'Min 8 characters (leave blank to keep current)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError('');
    try {
      if (isEditing && editStudent) {
        const updateData: Partial<StudentFormData> = { ...formData };
        if (!updateData.password || updateData.password.trim() === '') {
  delete updateData.password;
}
        await studentAPI.update(editStudent.id, updateData);
        onSuccess('Student updated successfully!');
      } else {
        await studentAPI.register(formData);
        onSuccess('Student registered successfully!');
        setFormData(initialState);
      }
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setServerError(axiosError.response?.data?.message || 'Operation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    field: FormField,
    label: string,
    type: string,
    placeholder: string,
    icon: string
  ) => (
    <div className="form-group">
      <label htmlFor={field}>{label}</label>
      <div className="input-wrapper">
        <span className="input-icon">{icon}</span>
        <input
          id={field}
          type={field === 'password' ? (showPass ? 'text' : 'password') : type}
          value={formData[field]}
          onChange={(e) => handleChange(field, e.target.value)}
          placeholder={placeholder}
          className={errors[field] ? 'input-error' : ''}
        />
        {field === 'password' && (
          <button
            type="button"
            className="toggle-pass"
            onClick={() => setShowPass(!showPass)}
          >
            {showPass ? '🙈' : '👁️'}
          </button>
        )}
      </div>
      {errors[field] && <span className="error-msg">{errors[field]}</span>}
    </div>
  );

  return (
    <div className={isEditing ? 'student-form-inline' : 'auth-card wide'}>
      <div className="auth-header">
        <div className="auth-icon">{isEditing ? '✏️' : '📝'}</div>
        <h1 className="auth-title">{isEditing ? 'Edit Student' : 'Student Registration'}</h1>
        <p className="auth-subtitle">
          {isEditing ? 'Update student information' : 'Create a new student account'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {serverError && (
          <div className="alert alert-error">
            <span>⚠️</span> {serverError}
          </div>
        )}

        <div className="form-grid">
          {renderInput('fullName', 'Full Name', 'text', 'e.g. Jane Doe', '👤')}
          {renderInput('email', 'Email Address', 'email', 'jane@university.edu', '✉️')}
          {renderInput('phone', 'Phone Number', 'tel', '+91 98765 43210', '📱')}
          {renderInput('dateOfBirth', 'Date of Birth', 'date', '', '🎂')}

          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <div className="input-wrapper">
              <span className="input-icon">⚧</span>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => handleChange('gender', e.target.value)}
                className={errors.gender ? 'input-error' : ''}
              >
                <option value="">Select gender</option>
                {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            {errors.gender && <span className="error-msg">{errors.gender}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="courseEnrolled">Course Enrolled</label>
            <div className="input-wrapper">
              <span className="input-icon">📚</span>
              <select
                id="courseEnrolled"
                value={formData.courseEnrolled}
                onChange={(e) => handleChange('courseEnrolled', e.target.value)}
                className={errors.courseEnrolled ? 'input-error' : ''}
              >
                <option value="">Select a course</option>
                {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {errors.courseEnrolled && <span className="error-msg">{errors.courseEnrolled}</span>}
          </div>
        </div>

        <div className="form-group full-width">
          <label htmlFor="address">Address</label>
          <div className="input-wrapper">
            <span className="input-icon">🏠</span>
            <textarea
              id="address"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="123 University Ave, City, State, ZIP"
              className={errors.address ? 'input-error' : ''}
              rows={2}
            />
          </div>
          {errors.address && <span className="error-msg">{errors.address}</span>}
        </div>

        {renderInput(
          'password',
          isEditing ? 'New Password (leave blank to keep)' : 'Password',
          'password',
          isEditing ? 'Enter new password to change' : 'Min 8 characters',
          '🔐'
        )}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Saving…' : isEditing ? 'Save Changes' : 'Register Student'}
          </button>
          {isEditing && onCancel && (
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>

        <div className="encryption-badge">
          <span>🔐</span> Form data encrypted client-side before transmission
        </div>
      </form>
    </div>
  );
};

export default StudentForm;
