using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("NotEmployee")]
    public class NotEmployee : Entity<long>
    {           
       public int? Insurance { get; set; }

        public int? SocialAssitant { get; set; }

        public int? Disability { get; set; }

        public int? TrustBeneficiary { get; set; } 
        
        public int? Pension { get; set; }

        public int? OtherIncome { get; set; }

        public virtual long UserId { get; set; }

    }
}
