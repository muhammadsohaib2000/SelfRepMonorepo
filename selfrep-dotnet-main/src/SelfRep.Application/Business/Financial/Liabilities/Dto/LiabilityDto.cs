using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Liabilities;

namespace SelfRep.Business.Financial.Liabilities.Dto;

[AutoMap(typeof(Liability))]
public class LiabilityDto : EntityDto<long>
{
    public long UserId { get; set; }
    public virtual ICollection<LiabilityDetailsDto> Liabilities { get; set; }
}
