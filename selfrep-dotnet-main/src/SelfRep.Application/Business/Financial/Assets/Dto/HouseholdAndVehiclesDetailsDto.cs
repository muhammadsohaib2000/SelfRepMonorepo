using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(HouseholdAndVehiclesDetails))]
public class HouseholdAndVehiclesDetailsDto : EntityDto<long>
{
    public string Name { get; set; }
    public string Description { get; set; }

    public bool IsInYourPossession { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
}
