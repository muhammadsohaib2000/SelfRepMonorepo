using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.ClaimDivorce;

namespace SelfRep.Business.ClaimDivorce.Dto
{
    [AutoMapTo(typeof(FamilyProperty))]
    [AutoMapFrom(typeof(FamilyProperty))]
    public class FamilyPropertyDto : EntityDto<long>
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
