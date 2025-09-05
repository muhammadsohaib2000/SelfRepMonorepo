using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Employee")]
    public class Employee : Entity<long>
    {           
       public string? Employer { get; set; }

        public string? WorkAddress { get; set; }

        public int? EmploymentLength { get; set; }

        public string? JobTitle { get; set; }

        public string? WorkPhone { get; set; }

        public string? PayFrequency { get; set; }

        public virtual long UserId { get; set; }

    }
}
