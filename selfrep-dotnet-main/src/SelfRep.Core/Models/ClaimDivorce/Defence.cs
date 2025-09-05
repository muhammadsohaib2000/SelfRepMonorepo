using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.ClaimDivorce
{
    [Table("Defence")]
    public class Defence : Entity<long>
    {
        public long UserId { get; set; }
        public string? ReliefSoughtClaims { get; set; }
        public string? ContestStatementClaims { get; set; }
        public string? ReasonContestingClaims { get; set; }
        public string? AnyDetails { get; set; }
        public string? ReliefSoughtProperties { get; set; }
        public string? ContestStatementProperties { get; set; }
        public string? ReasonContestingProperties { get; set; }
        public string? ReliefSoughtUnjustEnrichment { get; set; }
        public string? ContestStatementUnjustEnrichment { get; set; }
        public string? ReasonContestingUnjustEnrichment { get; set; }
        public string? DefendantLawyer { get; set; }
    }
}
