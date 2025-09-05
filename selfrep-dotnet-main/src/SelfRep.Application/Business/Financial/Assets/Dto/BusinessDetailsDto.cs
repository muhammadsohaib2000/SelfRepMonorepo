using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(BusinessDetails))]
public class BusinessDetailsDto : EntityDto<long>
{
    public string CompanyName { get; set; }
    public string Interest { get; set; }
    public double EstimatedMarketValueOnMarriageDate { get; set; }
    public double EstimatedMarketValueOnValuationDate { get; set; }
    public double EstimatedMarketValueToday { get; set; }
}
