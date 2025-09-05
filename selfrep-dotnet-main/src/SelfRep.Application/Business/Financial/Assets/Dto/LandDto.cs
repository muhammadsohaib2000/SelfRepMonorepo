using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(Land))]
public class LandDto : EntityDto<long>
{
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<PropertyDto> Properties { get; set; }
    
    public long UserId { get; set; }
}
