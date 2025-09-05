using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.DisposedOfProperty;

namespace SelfRep.Business.Financial.DisposedOfProperty.Dto;

[AutoMap(typeof(DisposedProperty))]
public class DisposedPropertyDto : EntityDto<long>
{
    public long UserId { get; set; }
    public virtual ICollection<DisposedPropertyDetailsDto> DisposedProperties { get; set; }
}
