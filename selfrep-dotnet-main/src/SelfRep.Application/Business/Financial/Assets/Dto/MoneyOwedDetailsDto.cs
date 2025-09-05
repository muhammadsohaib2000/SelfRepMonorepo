using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(MoneyOwedDetails))]
public class MoneyOwedDetailsDto : EntityDto<long>
{
    public string Details { get; set; }
    public double AmountOwedOnMarriageDate { get; set; }
    public double AmountOwedOnValuationDate { get; set; }
    public double AmountOwedToday { get; set; }
}
