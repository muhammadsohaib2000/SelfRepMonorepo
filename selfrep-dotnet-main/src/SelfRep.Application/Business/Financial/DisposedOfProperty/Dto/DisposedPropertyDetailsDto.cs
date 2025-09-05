using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.DisposedOfProperty;

namespace SelfRep.Business.Financial.DisposedOfProperty.Dto;

[AutoMap(typeof(DisposedPropertyDetails))]
public class DisposedPropertyDetailsDto : EntityDto<long>
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double Value { get; set; }
}
