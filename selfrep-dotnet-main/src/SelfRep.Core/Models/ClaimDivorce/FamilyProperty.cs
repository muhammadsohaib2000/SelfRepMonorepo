using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.ClaimDivorce
{
    [Table("FamilyProperty")]
    public class FamilyProperty : Entity<long>
    {
        public long UserId { get; set; }
        public bool OrderEqualDistribution { get; set; } = false;
        public bool OrderUnequalDistribution { get; set; } = false;
        public bool OrderDeclaringExempt { get; set; } = false;
        public bool OrderAllocation { get; set; } = false;
        public bool FamilyExclusivePossession { get; set; } = false;
        public bool ExclusiveUseHousehold { get; set; } = false;
        public bool OccupationRent { get; set; } = false;
        public bool PreservationOrder { get; set; } = false;
        public bool OtherRelief { get; set; } = false;
        public string? OtherReliefDetails { get; set; }
        public bool CostThisAction { get; set; } = false;
        public string? ClaimsUnjustEnrichment { get; set; }
    }
}
