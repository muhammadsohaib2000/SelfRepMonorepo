using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Company")]
    public class Company : Entity<long>
    {           
       public string? Name { get; set; }

        public bool? Propietor { get; set; }

        public bool? Partnership { get; set; }

        public bool? Incorporation { get; set; }

        public int? Ownership { get; set; }       

        public virtual long UserId { get; set; }

    }
}
