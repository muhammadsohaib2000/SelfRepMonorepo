using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Liabilities;

namespace SelfRep.Business.Financial.Liabilities.Dto;

[AutoMap(typeof(LiabilityDetails))]
public class LiabilityDetailsDto : EntityDto<long>
{
    public string Category { get; set; }
    public string Details { get; set; }

    public double AmountOwingOnMarriageDate { get; set; }
    public double AmountOwingOnValuationDate { get; set; }
    public double AmountOwingToday { get; set; }
}
