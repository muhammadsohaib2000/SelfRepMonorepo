using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(OtherProperty))]
public class OtherPropertyDto : EntityDto<long>
{
    public long UserId { get; set; }
    public virtual ICollection<OtherPropertyDetailsDto> OtherPropertiesList { get; set; }
}
