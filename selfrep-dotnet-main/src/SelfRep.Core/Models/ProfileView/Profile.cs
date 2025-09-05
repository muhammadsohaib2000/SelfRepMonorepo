using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Profiles")]
    public class ProfileView : Entity<long>
    {   
        [Required]
        public string Firstname { get; set; }

        [Required]
        public string Lastname { get; set; }

        [Required]
        public string Address { get; set; }

        [Required]
        public string ProvinceOrState { get; set; }

        [Required]
        public string Country { get; set; }

        [Required]
        public string Phone { get; set; }

        [Required]
        public string Mobile { get; set; }

        [Required]
        public string Email { get; set; }

        public DateTime DateOfBirth { get; set; }

        public string PlaceOfBirth { get; set; }

        [Required]
        public string EmploymentStatus { get; set; }

        [Required]
        public bool MarriedToExSpouse { get; set; }

        public virtual ICollection<Children> Children { get; set; }

        public virtual ICollection<Spouse> Spouse { get; set; }

        public virtual ICollection<ExSpouse> ExSpouse { get; set; }

        public virtual ICollection<Employee> Employee { get; set; }

        public virtual ICollection<NotEmployee> NotEmployee { get; set; }

        public virtual ICollection<Company> Company { get; set; }

        public virtual long UserId { get; set; }
    }
}
