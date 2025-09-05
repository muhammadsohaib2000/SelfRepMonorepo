using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.ExcludedProperties;

namespace SelfRep.Business.Financial.ExcludedProperties.Dto;

[AutoMap(typeof(ExcludedProperty))]
public class ExcludedPropertyDto : EntityDto<long>
{
    public long UserId { get; set; }
    public ICollection<ExcludedPropertyDetailsDto> Properties { get; set; }
}
