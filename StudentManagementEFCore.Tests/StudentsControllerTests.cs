
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;
using StudentManagementEFCore.Controllers;
using StudentManagementEFCore.Data;
using StudentManagementEFCore.Models;
using Xunit;

namespace StudentManagementEFCore.Tests
{
    public class StudentsControllerTests
    {
        private ApplicationDbContext CreateContext()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new ApplicationDbContext(options);
        }

        [Fact]
        public async Task GetStudents_ReturnsAllStudents()
        {
            using var context = CreateContext();

            context.Students.Add(new Student
            {
                Name = "Ravi",
                DateOfBirth = new DateTime(2003, 5, 10),
                Designation = "Student",
                Course = "CSE",
                Email = "ravi@test.com"
            });

            await context.SaveChangesAsync();

            var controller = new StudentsController(context);

            var result = await controller.GetStudents();

            var okResult = Assert.IsType<OkObjectResult>(result);
            var students = Assert.IsType<List<Student>>(okResult.Value);

            Assert.Single(students);
            Assert.Equal("Ravi", students[0].Name);
        }

        [Fact]
        public async Task GetStudent_ReturnsStudent_WhenFound()
        {
            using var context = CreateContext();

            var student = new Student
            {
                Name = "Priya",
                DateOfBirth = new DateTime(2002, 8, 15),
                Designation = "Student",
                Course = "ECE",
                Email = "priya@test.com"
            };

            context.Students.Add(student);
            await context.SaveChangesAsync();

            var controller = new StudentsController(context);

            var result = await controller.GetStudent(student.StudentId);

            var okResult = Assert.IsType<OkObjectResult>(result);
            var returnedStudent = Assert.IsType<Student>(okResult.Value);

            Assert.Equal("Priya", returnedStudent.Name);
        }

        [Fact]
        public async Task GetStudent_ReturnsNotFound_WhenMissing()
        {
            using var context = CreateContext();

            var controller = new StudentsController(context);

            var result = await controller.GetStudent(100);

            Assert.IsType<NotFoundObjectResult>(result);
        }

        [Fact]
        public async Task AddStudent_AddsStudentSuccessfully()
        {
            using var context = CreateContext();

            var controller = new StudentsController(context);

            var student = new Student
            {
                Name = "Arun",
                DateOfBirth = new DateTime(2003, 3, 20),
                Designation = "Student",
                Course = "IT",
                Email = "arun@test.com"
            };

            var result = await controller.AddStudent(student);

            Assert.IsType<OkObjectResult>(result);
            Assert.Equal(1, await context.Students.CountAsync());
        }

        [Fact]
        public async Task AddStudent_RejectsDuplicateEmail()
        {
            using var context = CreateContext();

            context.Students.Add(new Student
            {
                Name = "Existing Student",
                DateOfBirth = new DateTime(2002, 1, 1),
                Designation = "Student",
                Course = "CSE",
                Email = "same@test.com"
            });

            await context.SaveChangesAsync();

            var controller = new StudentsController(context);

            var duplicate = new Student
            {
                Name = "Another Student",
                DateOfBirth = new DateTime(2003, 1, 1),
                Designation = "Student",
                Course = "ECE",
                Email = "same@test.com"
            };

            var result = await controller.AddStudent(duplicate);

            Assert.IsType<ConflictObjectResult>(result);
            Assert.Equal(1, await context.Students.CountAsync());
        }

        [Fact]
        public async Task UpdateStudent_UpdatesStudentSuccessfully()
        {
            using var context = CreateContext();

            var student = new Student
            {
                Name = "Old Name",
                DateOfBirth = new DateTime(2002, 1, 1),
                Designation = "Student",
                Course = "CSE",
                Email = "student@test.com"
            };

            context.Students.Add(student);
            await context.SaveChangesAsync();

            var controller = new StudentsController(context);

            student.Name = "Updated Name";
            student.Course = "IT";

            var result = await controller.UpdateStudent(
                student.StudentId, student);

            Assert.IsType<OkObjectResult>(result);

            var updated = await context.Students.FindAsync(student.StudentId);

            Assert.Equal("Updated Name", updated!.Name);
            Assert.Equal("IT", updated.Course);
        }

        [Fact]
        public async Task DeleteStudent_DeletesStudentSuccessfully()
        {
            using var context = CreateContext();

            var student = new Student
            {
                Name = "Delete Student",
                DateOfBirth = new DateTime(2002, 1, 1),
                Designation = "Student",
                Course = "ECE",
                Email = "delete@test.com"
            };

            context.Students.Add(student);
            await context.SaveChangesAsync();

            var controller = new StudentsController(context);

            var result = await controller.DeleteStudent(student.StudentId);

            Assert.IsType<OkObjectResult>(result);
            Assert.Equal(0, await context.Students.CountAsync());
        }

        [Fact]
        public async Task Login_ReturnsUnauthorized_WhenUserDoesNotExist()
        {
            using var context = CreateContext();

            var mockConfiguration = new Mock<IConfiguration>();

            var controller = new AuthController(
                context,
                mockConfiguration.Object
            );

            var login = new LoginRequest
            {
                Email = "unknown@test.com",
                Password = "WrongPassword"
            };

            var result = await controller.Login(login);

            Assert.IsType<UnauthorizedObjectResult>(result);
        }
    }
}
