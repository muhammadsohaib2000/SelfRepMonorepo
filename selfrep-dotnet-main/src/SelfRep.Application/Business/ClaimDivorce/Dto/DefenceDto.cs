using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.ClaimDivorce;

namespace SelfRep.Business.ClaimDivorce.Dto
{
    [AutoMapTo(typeof(Defence))]
    [AutoMapFrom(typeof(Defence))]
    public class DefenceDto : EntityDto<long>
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
