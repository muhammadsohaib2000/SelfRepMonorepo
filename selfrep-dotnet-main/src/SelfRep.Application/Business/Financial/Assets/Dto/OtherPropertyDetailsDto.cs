using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(OtherPropertyDetails))]
public class OtherPropertyDetailsDto : EntityDto<long>
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
}
