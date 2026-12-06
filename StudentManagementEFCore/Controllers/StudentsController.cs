
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using StudentManagementEFCore.Data;
using StudentManagementEFCore.Models;

namespace StudentManagementEFCore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StudentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public StudentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/students
        [HttpGet]
        [Authorize(Roles = "Student,Teacher")]
        public async Task<IActionResult> GetStudents()
        {
            var students = await _context.Students
                .OrderBy(s => s.StudentId)
                .ToListAsync();

            return Ok(students);
        }

        // GET: api/students/1
        [HttpGet("{id}")]
        [Authorize(Roles = "Student,Teacher")]
        public async Task<IActionResult> GetStudent(int id)
        {
            var student = await _context.Students.FindAsync(id);

            if (student == null)
                return NotFound("Student not found");

            return Ok(student);
        }

        // POST: api/students
        [HttpPost]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> AddStudent(Student student)
        {
            student.Email = student.Email.Trim();

            bool emailExists = await _context.Students
                .AnyAsync(s => s.Email == student.Email);

            if (emailExists)
                return Conflict("A student with this email already exists.");

            _context.Students.Add(student);
            await _context.SaveChangesAsync();

            return Ok(student);
        }

        // PUT: api/students/1
        [HttpPut("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> UpdateStudent(
            int id, Student student)
        {
            if (id != student.StudentId)
                return BadRequest("Student ID mismatch");

            var existingStudent = await _context.Students.FindAsync(id);

            if (existingStudent == null)
                return NotFound("Student not found");

            student.Email = student.Email.Trim();

            bool emailExists = await _context.Students
                .AnyAsync(s => s.Email == student.Email
                            && s.StudentId != id);

            if (emailExists)
                return Conflict("Another student already uses this email.");

            existingStudent.Name = student.Name;
            existingStudent.DateOfBirth = student.DateOfBirth;
            existingStudent.Designation = student.Designation;
            existingStudent.Course = student.Course;
            existingStudent.Email = student.Email;

            await _context.SaveChangesAsync();

            return Ok(existingStudent);
        }

        // DELETE: api/students/1
        [HttpDelete("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> DeleteStudent(int id)
        {
            var student = await _context.Students.FindAsync(id);

            if (student == null)
                return NotFound("Student not found");

            _context.Students.Remove(student);
            await _context.SaveChangesAsync();

            return Ok("Student deleted successfully");
        }
    }
}
