using System;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Documents")]
    public class Documents : Entity<long>
    {
        [Required]
        public string Name { get; set; }

        [Required]
        public DateTime Released { get; set; }

        [Required]
        public string DocumentCode { get; set; }

        [Required]
        public string Country { get; set; }

        [Required]
        public string Region { get; set; }

        public string FileName { get; set; }

        public byte[] FileContent { get; set; }

        public bool Active { get; set; } = true;

        public string Tags { get; set; }
    }
}
