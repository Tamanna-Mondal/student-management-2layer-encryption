import React, { useState, useEffect, useCallback } from 'react';
import { studentAPI, Student } from '../utils/api';
import StudentForm from './StudentForm';

interface StudentListProps {
  onMessage: (msg: string, type: 'success' | 'error') => void;
}

const StudentList: React.FC<StudentListProps> = ({ onMessage }) => {
  const [students, setStudents]       = useState<Student[]>([]);
  const [loading, setLoading]         = useState(true);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [deleting, setDeleting]       = useState(false);
  const [search, setSearch]           = useState('');

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentAPI.getAll();
      setStudents(data);
    } catch {
      onMessage('Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [onMessage]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await studentAPI.delete(id);
      onMessage('Student deleted successfully', 'success');
      setDeleteId(null);
      fetchStudents();
    } catch {
      onMessage('Failed to delete student', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleEditSuccess = (msg: string) => {
    onMessage(msg, 'success');
    setEditStudent(null);
    fetchStudents();
  };

  const filtered = students.filter((s) =>
    search === '' ||
    s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.courseEnrolled?.toLowerCase().includes(search.toLowerCase())
  );

  if (editStudent) {
    return (
      <div className="edit-overlay">
        <StudentForm
          editStudent={editStudent}
          onSuccess={handleEditSuccess}
          onCancel={() => setEditStudent(null)}
        />
      </div>
    );
  }

  return (
    <div className="student-list">
      <div className="list-header">
        <div>
          <h2 className="list-title">Student Directory</h2>
          <p className="list-subtitle">
            {students.length} student{students.length !== 1 ? 's' : ''} registered
          </p>
        </div>
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search students…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Decrypting student data…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎓</div>
          <h3>{search ? 'No results found' : 'No students yet'}</h3>
          <p>{search ? 'Try a different search term' : 'Register the first student above'}</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="student-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course</th>
                <th>DOB</th>
                <th>Gender</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, idx) => (
                <tr key={student.id}>
                  <td className="row-num">{idx + 1}</td>
                  <td className="name-cell">
                    <div className="avatar">{student.fullName?.[0]?.toUpperCase() || '?'}</div>
                    <span>{student.fullName}</span>
                  </td>
                  <td>{student.email}</td>
                  <td>{student.phone}</td>
                  <td>
                    <span className="course-badge">{student.courseEnrolled}</span>
                  </td>
                  <td>{student.dateOfBirth}</td>
                  <td>{student.gender}</td>
                  <td className="actions-cell">
                    <button
                      className="btn-edit"
                      onClick={() => setEditStudent(student)}
                      title="Edit student"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => setDeleteId(student.id)}
                      title="Delete student"
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">⚠️</div>
            <h3>Delete Student?</h3>
            <p>This action cannot be undone. The student record will be permanently removed.</p>
            <div className="modal-actions">
              <button
                className="btn-delete-confirm"
                onClick={() => handleDelete(deleteId)}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Yes, Delete'}
              </button>
              <button className="btn-secondary" onClick={() => setDeleteId(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
