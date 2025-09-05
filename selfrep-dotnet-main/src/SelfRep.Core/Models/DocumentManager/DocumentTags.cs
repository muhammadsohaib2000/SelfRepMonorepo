using System;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("DocumentTags")]
    public class DocumentTags : Entity<long>
    {
        [Required]
        public string Value { get; set; }

        [Required]
        public string Description { get; set; }
    }
}
