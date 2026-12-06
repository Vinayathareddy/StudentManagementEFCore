
import { render, screen, fireEvent } from "@testing-library/react";
import axios from "axios";
import App from "./App";

jest.mock("axios");

describe("Student Management App", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    test("renders application heading", () => {
        render(<App />);

        expect(
            screen.getByRole("heading", {
                level: 1,
                name: "Student Management System"
            })
        ).toBeInTheDocument();
    });

    test("displays login form by default", () => {
        render(<App />);

        expect(
            screen.getByRole("heading", { name: "Welcome Back" })
        ).toBeInTheDocument();

        expect(
            screen.getByPlaceholderText("Enter your email")
        ).toBeInTheDocument();

        expect(
            screen.getByPlaceholderText("Enter your password")
        ).toBeInTheDocument();
    });

    test("switches to registration form", () => {
        render(<App />);

        fireEvent.click(
            screen.getByRole("button", { name: "Register" })
        );

        expect(
            screen.getByRole("heading", { name: "Create Account" })
        ).toBeInTheDocument();
    });

    test("shows Student and Teacher registration options", () => {
        render(<App />);

        fireEvent.click(
            screen.getByRole("button", { name: "Register" })
        );

        expect(
            screen.getByRole("option", { name: "Student" })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("option", { name: "Teacher" })
        ).toBeInTheDocument();
    });

    test("successfully registers a user", async () => {
        axios.post.mockResolvedValue({
            data: { message: "Registration successful" }
        });

        render(<App />);

        fireEvent.click(
            screen.getByRole("button", { name: "Register" })
        );

        fireEvent.change(
            screen.getByPlaceholderText("Enter full name"),
            { target: { value: "Test User" } }
        );

        fireEvent.change(
            document.querySelector('input[type="date"]'),
            { target: { value: "2003-05-15" } }
        );

        fireEvent.change(
            screen.getByPlaceholderText("Enter email"),
            { target: { value: "test@gmail.com" } }
        );

        fireEvent.change(
            screen.getByPlaceholderText("Create password"),
            { target: { value: "Test123" } }
        );

        fireEvent.click(
            screen.getAllByRole("button", { name: "Register" })[1]
        );

        expect(
            await screen.findByText(
                "Registration successful! Please login."
            )
        ).toBeInTheDocument();

        expect(axios.post).toHaveBeenCalledWith(
            "https://localhost:7182/api/auth/register",
            expect.objectContaining({
                name: "Test User",
                dateOfBirth: "2003-05-15",
                email: "test@gmail.com",
                password: "Test123"
            })
        );
    });

    test("shows error when login fails", async () => {
        axios.post.mockRejectedValue({
            response: {
                data: "Invalid email or password"
            }
        });

        render(<App />);

        fireEvent.change(
            screen.getByPlaceholderText("Enter your email"),
            { target: { value: "wrong@gmail.com" } }
        );

        fireEvent.change(
            screen.getByPlaceholderText("Enter your password"),
            { target: { value: "wrong123" } }
        );

        fireEvent.click(
            screen.getAllByRole("button", { name: "Login" })[1]
        );

        expect(
            await screen.findByText("Invalid email or password")
        ).toBeInTheDocument();
    });

    test("logs in successfully and displays dashboard", async () => {
        axios.post.mockResolvedValue({
            data: {
                token: "test-jwt-token",
                role: "Teacher",
                name: "Test Teacher"
            }
        });

        axios.get.mockResolvedValue({
            data: []
        });

        render(<App />);

        fireEvent.change(
            screen.getByPlaceholderText("Enter your email"),
            { target: { value: "teacher@gmail.com" } }
        );

        fireEvent.change(
            screen.getByPlaceholderText("Enter your password"),
            { target: { value: "Test123" } }
        );

        fireEvent.click(
            screen.getAllByRole("button", { name: "Login" })[1]
        );

        expect(
            await screen.findByText("Welcome, Test Teacher!")
        ).toBeInTheDocument();

        expect(
            screen.getByText(/Logged in as/)
        ).toBeInTheDocument();

        expect(
            screen.getByRole("heading", { name: "Add New Student" })
        ).toBeInTheDocument();

        expect(localStorage.getItem("token")).toBe("test-jwt-token");
    });

    test("displays empty student records message", async () => {
        localStorage.setItem("token", "test-jwt-token");
        localStorage.setItem("role", "Student");
        localStorage.setItem("name", "Test Student");

        axios.get.mockResolvedValue({
            data: []
        });

        render(<App />);

        expect(
            await screen.findByText("No student records found.")
        ).toBeInTheDocument();
    });

    test("logs out and returns to login page", async () => {
        localStorage.setItem("token", "test-jwt-token");
        localStorage.setItem("role", "Teacher");
        localStorage.setItem("name", "Test Teacher");

        axios.get.mockResolvedValue({
            data: []
        });

        render(<App />);

        expect(
            await screen.findByText("Welcome, Test Teacher!")
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole("button", { name: "Logout" })
        );

        expect(
            screen.getByRole("heading", { name: "Welcome Back" })
        ).toBeInTheDocument();

        expect(
            screen.getByText("Logged out successfully.")
        ).toBeInTheDocument();

        expect(localStorage.getItem("token")).toBeNull();
        expect(localStorage.getItem("role")).toBeNull();
        expect(localStorage.getItem("name")).toBeNull();
    });
});
