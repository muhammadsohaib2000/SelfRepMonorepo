using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.ClaimDivorce
{
    [Table("ClaimDivorce")]
    public class Claims : Entity<long>
    {
        public bool NowSeparated { get; set; }
        public bool Adultery { get; set; }
        public bool Cruelty { get; set; }
        public string? ParentingArrangement { get; set; }
        public string? PlaintiffNoticeWay { get; set; }
        public string? DefendantNoticeWay { get; set; }
        public string? FinancialArrangement { get; set; }
        public string? Agreements { get; set; }
        public string? CourtProceeding { get; set; }
        public string? CourtProceedingDetails { get; set; }
        public bool ClaimingSupport { get; set; } = false;
        public string? ClaimingDetails { get; set; }
        public bool NotClaimingSupport { get; set; } = false;
        public bool ProposesSupport { get; set; } = false;
        public string? ProposesDetails { get; set; }
        public bool PartiesResidentSamePlace { get; set; } = true;
        public bool JointResidentSamePlace { get; set;} = true;
        public bool HabitualResidentSamePlace { get; set;} = true;
        public bool ClaimDivorceIssuedSamePlace { get; set; } = true;
        public bool SpouseDeceased { get; set; } = false;
        public bool AdquiredPropertiesSeparated { get; set; } = false;
        public bool AdquiredPropertiesTogether { get; set; } = false;
        public DateTime? SeparationAgreementDate { get; set; }
        public string? Exemptions { get; set; }
        public bool EqualDivision { get; set; } = false;
        public bool UnequalDivision { get; set; } = false;
        public string? DivisionDetails { get; set; }
        public bool NotUnjustEnrichment { get; set; } = false;
        public bool UnjustEnrichment { get; set; } = false;
        public string? UnjustEnrichmentDetails { get; set; }
        public long UserId { get; set; }
    }
}
