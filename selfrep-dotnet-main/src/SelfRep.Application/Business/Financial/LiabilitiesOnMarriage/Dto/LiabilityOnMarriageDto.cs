using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.LiabilitiesOnMarriage;

namespace SelfRep.Business.Financial.LiabilitiesOnMarriage.Dto;

[AutoMap(typeof(LiabilityOnMarriage))]
public class LiabilityOnMarriageDto : EntityDto<long>
{
    public long UserId { get; set; }
    public virtual ICollection<LiabilityOnMarriageDetailsDto> Liabilities { get; set; }
}
