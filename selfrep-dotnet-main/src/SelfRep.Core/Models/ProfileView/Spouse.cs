using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Spouse")]
    public class Spouse : Entity<long>
    {           
        public string? Fullname { get; set; }

        public string? Lastname { get; set; }

        public string? BirthLastname { get; set; }

        public DateTime? DateOfBirth { get; set; }
       
        public string? BirthPlace { get; set; }      
        
        public string? Phone { get; set; }

        public string? Mobile { get; set; }

        public string? Address { get; set; }

        public int? TimeLivingInAddress { get; set; }

        public string? Email { get; set; }

        public bool? PreviousMarried { get; set; }

        public bool? WereMarried { get; set; }

        public bool? Divorced { get; set; }

        public string? DivorceCity { get; set; }

        public string? Employer { get; set; }

        public string? WorkAddress { get; set; }

        public int? EmploymentLength { get; set; }

        public string? JobTitle { get; set; }

        public virtual long UserId { get; set; }
    }
}
