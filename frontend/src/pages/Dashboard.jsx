
import { useEffect, useState } from "react";

import {
    getAllStudents,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent
} from "../services/studentService";

function Dashboard() {

    const emptyForm = {
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        department: "",
        enrollmentDate: ""
    };

    const [students, setStudents] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Fetch all students
    const fetchStudents = async () => {
        try {
            setLoading(true);

            const response = await getAllStudents();

            setStudents(response.data);
            setError("");

        } catch (err) {
            console.error(err);
            setError("Unable to fetch students.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Open add form
    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setShowForm(true);
    };

    // Open edit form
    const openEditForm = async (id) => {
        try {
            const response = await getStudentById(id);

            setFormData({
                ...response.data,
                enrollmentDate: response.data.enrollmentDate || ""
            });

            setEditingId(id);
            setShowForm(true);
            setSelectedStudent(null);

        } catch (err) {
            console.error(err);
            alert("Unable to fetch student details.");
        }
    };

    // Add or update student
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            if (editingId !== null) {
                await updateStudent(editingId, formData);
                alert("Student updated successfully!");
            } else {
                await addStudent(formData);
                alert("Student added successfully!");
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await fetchStudents();

        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.message ||
                "Unable to save student. Check your details."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete student
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmed) return;

        try {
            await deleteStudent(id);

            alert("Student deleted successfully!");

            await fetchStudents();

        } catch (err) {
            console.error(err);
            alert("Unable to delete student.");
        }
    };

    // View student by ID
    const handleView = async (id) => {
        try {
            const response = await getStudentById(id);

            setSelectedStudent(response.data);

        } catch (err) {
            console.error(err);
            alert("Unable to fetch student details.");
        }
    };

    // Search by ID, name or email
    const filteredStudents = students.filter((student) => {

        const query = search.trim().toLowerCase();

        const fullName =
            `${student.firstName} ${student.lastName}`.toLowerCase();

        const studentId = String(student.id);

        const email = student.email.toLowerCase();

        return (
            studentId.includes(query) ||
            fullName.includes(query) ||
            email.includes(query)
        );
    });

    return (
        <div className="dashboard">

            {/* Dashboard Header */}
            <header className="dashboard-header">

                <div>
                    <h1>StudentHub</h1>
                    <p>Student Management Dashboard</p>
                </div>

            </header>

            {/* Statistics */}
            <section className="stats-container">

                <div className="stat-card">

                    <h3>Total Students</h3>

                    <h2>{students.length}</h2>

                </div>

            </section>

            {/* Student Records */}
            <section className="student-section">

                <div className="section-header">

                    <h2>Student Records</h2>

                    <button onClick={openAddForm}>
                        + Add Student
                    </button>

                </div>

                {/* Search */}
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by ID, name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {loading && <p>Loading students...</p>}

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {!loading && !error && (

                    <div className="table-container">

                        <table>

                            <thead>

                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Department</th>
                                <th>Actions</th>
                            </tr>

                            </thead>

                            <tbody>

                            {filteredStudents.map((student) => (

                                <tr key={student.id}>

                                    <td>{student.id}</td>

                                    <td>
                                        {student.firstName}{" "}
                                        {student.lastName}
                                    </td>

                                    <td>{student.email}</td>

                                    <td>{student.phoneNumber}</td>

                                    <td>{student.department}</td>

                                    <td className="action-buttons">

                                        <button
                                            className="view-btn"
                                            onClick={() =>
                                                handleView(student.id)
                                            }
                                        >
                                            View
                                        </button>

                                        <button
                                            className="edit-btn"
                                            onClick={() =>
                                                openEditForm(student.id)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                handleDelete(student.id)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>

                            ))}

                            </tbody>

                        </table>

                        {filteredStudents.length === 0 && (
                            <p className="empty-message">
                                No students found.
                            </p>
                        )}

                    </div>

                )}

            </section>

            {/* Add / Edit Student Modal */}
            {showForm && (

                <div className="modal-overlay">

                    <div className="modal">

                        <h2>
                            {editingId !== null
                                ? "Edit Student"
                                : "Add New Student"}
                        </h2>

                        <form onSubmit={handleSubmit}>

                            <div className="form-grid">

                                <input
                                    name="firstName"
                                    placeholder="First Name"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    name="lastName"
                                    placeholder="Last Name"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    name="phoneNumber"
                                    placeholder="Phone Number"
                                    value={formData.phoneNumber || ""}
                                    onChange={handleChange}
                                />

                                <input
                                    name="department"
                                    placeholder="Department"
                                    value={formData.department || ""}
                                    onChange={handleChange}
                                />

                                <input
                                    type="date"
                                    name="enrollmentDate"
                                    value={formData.enrollmentDate || ""}
                                    onChange={handleChange}
                                />

                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId !== null
                                            ? "Update Student"
                                            : "Add Student"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* View Student Details Modal */}
            {selectedStudent && (

                <div className="modal-overlay">

                    <div className="modal">

                        <h2>Student Details</h2>

                        <p>
                            <strong>ID:</strong>{" "}
                            {selectedStudent.id}
                        </p>

                        <p>
                            <strong>Name:</strong>{" "}
                            {selectedStudent.firstName}{" "}
                            {selectedStudent.lastName}
                        </p>

                        <p>
                            <strong>Email:</strong>{" "}
                            {selectedStudent.email}
                        </p>

                        <p>
                            <strong>Phone:</strong>{" "}
                            {selectedStudent.phoneNumber}
                        </p>

                        <p>
                            <strong>Department:</strong>{" "}
                            {selectedStudent.department}
                        </p>

                        <p>
                            <strong>Enrollment Date:</strong>{" "}
                            {selectedStudent.enrollmentDate}
                        </p>

                        <div className="modal-actions">

                            <button
                                onClick={() => setSelectedStudent(null)}
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Dashboard;
