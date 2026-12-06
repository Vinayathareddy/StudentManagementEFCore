
using System;
using System.ComponentModel.DataAnnotations;

namespace StudentManagementEFCore.Models
{
    public class Student
    {
        [Key]
        public int StudentId { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        public DateTime DateOfBirth { get; set; }

        [Required]
        public string Designation { get; set; } = "Student";

        [Required]
        public string Course { get; set; } = "Not specified";

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
    }
}
