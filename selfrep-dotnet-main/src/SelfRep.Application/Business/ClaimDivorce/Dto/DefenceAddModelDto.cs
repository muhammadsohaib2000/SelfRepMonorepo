namespace SelfRep.Business.ClaimDivorce.Dto
{
    public class DefenceAddModelDto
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
