using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.ClaimDivorce
{
    [Table("OtherClaims")]
    public class OtherClaims : Entity<long>
    {
        public long UserId { get; set; }
        public bool DivorceJudgment { get; set; } = false;
        public bool ParentingArrangement { get; set; } = false;
        public bool ChildSupport { get; set; } = false;
        public bool RetroactiveChildSupport { get; set; } = false;
        public bool SupportDefendant { get; set; } = false;
        public bool SupportPlaintiff { get; set; } = false;
        public bool RetroactiveSpouseSupport { get; set; } = false;
        public bool RestrainingOrder { get; set; } = false;
        public bool OtherRelief { get; set; } = false;
        public string? OtherReliefDetails { get; set; }
        public bool Cost { get; set; } = false;
    }
}
