using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.ExcludedProperties;

namespace SelfRep.Business.Financial.ExcludedProperties.Dto;

[AutoMap(typeof(ExcludedPropertyDetails))]
public class ExcludedPropertyDetailsDto : EntityDto<long>
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double ValueOnValuationDate { get; set; }
}
