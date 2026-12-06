
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "https://localhost:7182/api";

const emptyStudent = {
    studentId: 0,
    name: "",
    dateOfBirth: "",
    designation: "Student",
    course: "",
    email: ""
};

function getErrorMessage(error, fallback) {
    const data = error.response?.data;

    if (typeof data === "string") return data;
    if (data?.title) return data.title;
    if (data?.message) return data.message;

    return fallback;
}

function App() {
    const [page, setPage] = useState("login");

    const [loginData, setLoginData] = useState({
        email: "",
        password: ""
    });

    const [registerData, setRegisterData] = useState({
        name: "",
        dateOfBirth: "",
        designation: "Student",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [role, setRole] = useState(localStorage.getItem("role") || "");
    const [name, setName] = useState(localStorage.getItem("name") || "");
    const [students, setStudents] = useState([]);
    const [student, setStudent] = useState({ ...emptyStudent });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const authHeaders = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const loadStudents = async () => {
        if (!token) return;

        setIsLoading(true);

        try {
            const response = await axios.get(
                `${API_URL}/students`,
                authHeaders
            );

            setStudents(response.data);
        } catch (error) {
            setMessage(getErrorMessage(error, "Unable to load students."));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            loadStudents();
        }
    }, [token]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await axios.post(
                `${API_URL}/auth/login`,
                loginData
            );

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("role", response.data.role);
            localStorage.setItem("name", response.data.name);

            setToken(response.data.token);
            setRole(response.data.role);
            setName(response.data.name);
            setPage("dashboard");
            setLoginData({ email: "", password: "" });
            setMessage("Login successful!");
        } catch (error) {
            setMessage(getErrorMessage(error, "Login failed."));
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await axios.post(`${API_URL}/auth/register`, {
                ...registerData,
                email: registerData.email.trim()
            });

            setMessage("Registration successful! Please login.");
            setRegisterData({
                name: "",
                dateOfBirth: "",
                designation: "Student",
                email: "",
                password: ""
            });
            setPage("login");
        } catch (error) {
            setMessage(getErrorMessage(error, "Registration failed."));
        }
    };

    const saveStudent = async (e) => {
        e.preventDefault();

        if (isSaving) return;

        const cleanEmail = student.email.trim().toLowerCase();

        const duplicate = students.some(
            (item) =>
                item.email?.trim().toLowerCase() === cleanEmail &&
                item.studentId !== student.studentId
        );

        if (duplicate) {
            setMessage("This email already exists. Use a different email.");
            return;
        }

        setIsSaving(true);
        setMessage("");

        try {
            const studentData = {
                ...student,
                name: student.name.trim(),
                email: student.email.trim(),
                course: student.course.trim()
            };

            if (student.studentId === 0) {
                await axios.post(
                    `${API_URL}/students`,
                    studentData,
                    authHeaders
                );

                setMessage("Student added successfully.");
            } else {
                await axios.put(
                    `${API_URL}/students/${student.studentId}`,
                    studentData,
                    authHeaders
                );

                setMessage("Student updated successfully.");
            }

            setStudent({ ...emptyStudent });
            await loadStudents();
        } catch (error) {
            setMessage(
                getErrorMessage(error, "Unable to save student.")
            );
        } finally {
            setIsSaving(false);
        }
    };

    const editStudent = (item) => {
        setStudent({
            studentId: item.studentId,
            name: item.name || "",
            dateOfBirth: item.dateOfBirth?.substring(0, 10) || "",
            designation: item.designation || "Student",
            course: item.course || "",
            email: item.email || ""
        });

        setMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setStudent({ ...emptyStudent });
        setMessage("");
    };

    const deleteStudent = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this student record?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `${API_URL}/students/${id}`,
                authHeaders
            );

            if (student.studentId === id) {
                setStudent({ ...emptyStudent });
            }

            setMessage("Student deleted successfully.");
            await loadStudents();
        } catch (error) {
            setMessage(
                getErrorMessage(error, "Unable to delete student.")
            );
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");

        setToken("");
        setRole("");
        setName("");
        setStudents([]);
        setStudent({ ...emptyStudent });
        setPage("login");
        setMessage("Logged out successfully.");
    };

    return (
        <div className="App">
            <header className="app-header">
                <h1>Student Management System</h1>
                <p>Manage student information efficiently</p>
            </header>

            {!token ? (
                <main className="auth-container">
                    <div className="auth-card">
                        <div className="tabs">
                            <button
                                className={page === "login" ? "active-tab" : ""}
                                onClick={() => {
                                    setPage("login");
                                    setMessage("");
                                }}
                            >
                                Login
                            </button>

                            <button
                                className={page === "register" ? "active-tab" : ""}
                                onClick={() => {
                                    setPage("register");
                                    setMessage("");
                                }}
                            >
                                Register
                            </button>
                        </div>

                        {page === "login" ? (
                            <form onSubmit={handleLogin}>
                                <h2>Welcome Back</h2>
                                <p className="form-subtitle">
                                    Login to your account
                                </p>

                                <label>Email</label>
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    required
                                    value={loginData.email}
                                    onChange={(e) =>
                                        setLoginData({
                                            ...loginData,
                                            email: e.target.value
                                        })
                                    }
                                />

                                <label>Password</label>
                                <input
                                    type="password"
                                    placeholder="Enter your password"
                                    required
                                    value={loginData.password}
                                    onChange={(e) =>
                                        setLoginData({
                                            ...loginData,
                                            password: e.target.value
                                        })
                                    }
                                />

                                <button className="primary-btn" type="submit">
                                    Login
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister}>
                                <h2>Create Account</h2>
                                <p className="form-subtitle">
                                    Register as a Student or Teacher
                                </p>

                                <label>Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter full name"
                                    required
                                    value={registerData.name}
                                    onChange={(e) =>
                                        setRegisterData({
                                            ...registerData,
                                            name: e.target.value
                                        })
                                    }
                                />

                                <label>Date of Birth</label>
                                <input
                                    type="date"
                                    required
                                    value={registerData.dateOfBirth}
                                    onChange={(e) =>
                                        setRegisterData({
                                            ...registerData,
                                            dateOfBirth: e.target.value
                                        })
                                    }
                                />

                                <label>Designation</label>
                                <select
                                    value={registerData.designation}
                                    onChange={(e) =>
                                        setRegisterData({
                                            ...registerData,
                                            designation: e.target.value
                                        })
                                    }
                                >
                                    <option value="Student">Student</option>
                                    <option value="Teacher">Teacher</option>
                                </select>

                                <label>Email</label>
                                <input
                                    type="email"
                                    placeholder="Enter email"
                                    required
                                    value={registerData.email}
                                    onChange={(e) =>
                                        setRegisterData({
                                            ...registerData,
                                            email: e.target.value
                                        })
                                    }
                                />

                                <label>Password</label>
                                <input
                                    type="password"
                                    placeholder="Create password"
                                    required
                                    minLength="6"
                                    value={registerData.password}
                                    onChange={(e) =>
                                        setRegisterData({
                                            ...registerData,
                                            password: e.target.value
                                        })
                                    }
                                />

                                <button className="primary-btn" type="submit">
                                    Register
                                </button>
                            </form>
                        )}

                        {message && (
                            <p className="message">{message}</p>
                        )}
                    </div>
                </main>
            ) : (
                <main className="dashboard">
                    <section className="welcome-section">
                        <div>
                            <h2>Welcome, {name}!</h2>
                            <p>
                                Logged in as <strong>{role}</strong>
                            </p>
                        </div>

                        <div className="header-actions">
                            <button
                                className="secondary-btn"
                                onClick={loadStudents}
                                disabled={isLoading}
                            >
                                {isLoading ? "Refreshing..." : "Refresh"}
                            </button>

                            <button className="logout-btn" onClick={logout}>
                                Logout
                            </button>
                        </div>
                    </section>

                    {role === "Teacher" && (
                        <section className="form-section">
                            <h2>
                                {student.studentId === 0
                                    ? "Add New Student"
                                    : "Edit Student Details"}
                            </h2>

                            <form onSubmit={saveStudent}>
                                <div className="form-grid">
                                    <div>
                                        <label>Student Name</label>
                                        <input
                                            type="text"
                                            placeholder="Enter student name"
                                            required
                                            value={student.name}
                                            onChange={(e) =>
                                                setStudent({
                                                    ...student,
                                                    name: e.target.value
                                                })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label>Date of Birth</label>
                                        <input
                                            type="date"
                                            required
                                            value={student.dateOfBirth}
                                            onChange={(e) =>
                                                setStudent({
                                                    ...student,
                                                    dateOfBirth: e.target.value
                                                })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label>Designation</label>
                                        <select
                                            value={student.designation}
                                            onChange={(e) =>
                                                setStudent({
                                                    ...student,
                                                    designation: e.target.value
                                                })
                                            }
                                        >
                                            <option value="Student">Student</option>
                                            <option value="Teacher">Teacher</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label>Course</label>
                                        <input
                                            type="text"
                                            placeholder="Example: CSE, ECE, IT"
                                            required
                                            value={student.course}
                                            onChange={(e) =>
                                                setStudent({
                                                    ...student,
                                                    course: e.target.value
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="full-width">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            placeholder="Enter student email"
                                            required
                                            value={student.email}
                                            onChange={(e) =>
                                                setStudent({
                                                    ...student,
                                                    email: e.target.value
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="form-actions">
                                    <button
                                        className="primary-btn"
                                        type="submit"
                                        disabled={isSaving}
                                    >
                                        {isSaving
                                            ? "Saving..."
                                            : student.studentId === 0
                                                ? "Add Student"
                                                : "Update Student"}
                                    </button>

                                    {student.studentId !== 0 && (
                                        <button
                                            className="secondary-btn"
                                            type="button"
                                            onClick={cancelEdit}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </section>
                    )}

                    <section className="records-section">
                        <div className="records-heading">
                            <div>
                                <h2>Student Records</h2>
                                <p>Complete list of registered student records</p>
                            </div>

                            <span className="record-count">
                                Total: {students.length}
                            </span>
                        </div>

                        {isLoading ? (
                            <p className="empty-message">Loading records...</p>
                        ) : students.length === 0 ? (
                            <p className="empty-message">
                                No student records found.
                            </p>
                        ) : (
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Date of Birth</th>
                                            <th>Designation</th>
                                            <th>Course</th>
                                            <th>Email</th>
                                            {role === "Teacher" && <th>Actions</th>}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {students.map((item) => (
                                            <tr key={item.studentId}>
                                                <td>{item.studentId}</td>
                                                <td>{item.name}</td>
                                                <td>
                                                    {item.dateOfBirth?.substring(0, 10)}
                                                </td>
                                                <td>
                                                    <span className="role-label">
                                                        {item.designation}
                                                    </span>
                                                </td>
                                                <td>{item.course || "Not specified"}</td>
                                                <td>{item.email}</td>

                                                {role === "Teacher" && (
                                                    <td className="action-cell">
                                                        <button
                                                            className="edit-btn"
                                                            onClick={() => editStudent(item)}
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            className="delete-btn"
                                                            onClick={() =>
                                                                deleteStudent(item.studentId)
                                                            }
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    {message && (
                        <p className="message dashboard-message">{message}</p>
                    )}
                </main>
            )}

            <footer className="app-footer">
                Student Management System
            </footer>
        </div>
    );
}

export default App;
