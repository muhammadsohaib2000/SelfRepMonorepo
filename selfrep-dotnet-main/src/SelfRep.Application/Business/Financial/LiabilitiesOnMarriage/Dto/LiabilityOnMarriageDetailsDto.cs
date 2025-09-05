using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.LiabilitiesOnMarriage;

namespace SelfRep.Business.Financial.LiabilitiesOnMarriage.Dto;

[AutoMap(typeof(LiabilityOnMarriageDetails))]
public class LiabilityOnMarriageDetailsDto : EntityDto<long>
{
    public string CategoryAndDetails { get; set; }
    public double AssetsValueOnMarriageDate { get; set; }
    public double LiabilitiesValueOnMarriageDate { get; set; }
}
