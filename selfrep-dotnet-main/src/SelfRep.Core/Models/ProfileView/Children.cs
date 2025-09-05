using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Children")]
    public class Children : Entity<long>
    {           
        public string? Fullname { get; set; }
        
        public DateTime? DateOfBirth { get; set; }

        public int? Age { get; set; }
       
        public string? School { get; set; }
        
        public string? Grade { get; set; }
        
        public string? Residence { get; set; }

        public virtual long UserId { get; set; }

    }
}
