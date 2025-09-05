using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Income;

namespace SelfRep.Business.Financial.Income.Dto;

[AutoMap(typeof(OtherBenefit))]
public class OtherBenefitDto : EntityDto<long>
{
    public string Item { get; set; }
    public string Details { get; set; }
    public double YearlyMarketValue { get; set; }
}
