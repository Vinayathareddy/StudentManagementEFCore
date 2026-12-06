
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentManagementEFCore.Controllers;
using StudentManagementEFCore.Data;
using StudentManagementEFCore.Models;
using Xunit;

namespace StudentManagementEFCores.Tests
{
    public class StudentControllerTests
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
                Name = "Test Student",
                DateOfBirth = new DateTime(2003, 5, 15),
                Designation = "Student",
                Course = "Computer Science",
                Email = "test@gmail.com"
            });

            await context.SaveChangesAsync();

            var controller = new StudentsController(context);
            var result = await controller.GetStudents();

            var okResult = Assert.IsType<OkObjectResult>(result);
            var students = Assert.IsType<List<Student>>(okResult.Value);

            Assert.Single(students);
        }

        [Fact]
        public async Task GetStudent_ReturnsStudent_WhenIdExists()
        {
            using var context = CreateContext();

            var student = new Student
            {
                Name = "Ravi",
                DateOfBirth = new DateTime(2003, 5, 15),
                Designation = "Student",
                Course = "Computer Science",
                Email = "ravi@gmail.com"
            };

            context.Students.Add(student);
            await context.SaveChangesAsync();

            var controller = new StudentsController(context);
            var result = await controller.GetStudent(student.StudentId);

            var okResult = Assert.IsType<OkObjectResult>(result);
            var returnedStudent = Assert.IsType<Student>(okResult.Value);

            Assert.Equal("Ravi", returnedStudent.Name);
        }

        [Fact]
        public async Task AddStudent_ReturnsCreatedStudent()
        {
            using var context = CreateContext();

            var controller = new StudentsController(context);

            var student = new Student
            {
                Name = "Ammu",
                DateOfBirth = new DateTime(2003, 6, 15),
                Designation = "Student",
                Course = "Information Technology",
                Email = "ammu@gmail.com"
            };

            var result = await controller.AddStudent(student);

            var okResult = Assert.IsType<OkObjectResult>(result);
            var returnedStudent = Assert.IsType<Student>(okResult.Value);

            Assert.Equal("Ammu", returnedStudent.Name);
        }

        [Fact]
        public async Task UpdateStudent_ReturnsUpdatedStudent()
        {
            using var context = CreateContext();

            var student = new Student
            {
                Name = "Old Name",
                DateOfBirth = new DateTime(2003, 5, 15),
                Designation = "Student",
                Course = "Computer Science",
                Email = "update@gmail.com"
            };

            context.Students.Add(student);
            await context.SaveChangesAsync();

            student.Name = "Updated Name";
            student.Course = "Information Technology";

            var controller = new StudentsController(context);

            var result = await controller.UpdateStudent(
                student.StudentId, student);

            var okResult = Assert.IsType<OkObjectResult>(result);
            var returnedStudent = Assert.IsType<Student>(okResult.Value);

            Assert.Equal("Updated Name", returnedStudent.Name);
            Assert.Equal("Information Technology", returnedStudent.Course);
        }

        [Fact]
        public async Task DeleteStudent_ReturnsSuccess_WhenStudentExists()
        {
            using var context = CreateContext();

            var student = new Student
            {
                Name = "Delete Test",
                DateOfBirth = new DateTime(2003, 5, 15),
                Designation = "Student",
                Course = "Computer Science",
                Email = "delete@gmail.com"
            };

            context.Students.Add(student);
            await context.SaveChangesAsync();

            var controller = new StudentsController(context);
            var result = await controller.DeleteStudent(student.StudentId);

            var okResult = Assert.IsType<OkObjectResult>(result);

            Assert.Equal("Student deleted successfully", okResult.Value);
            Assert.Empty(await context.Students.ToListAsync());
        }
    }
}
