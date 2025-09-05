using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;
using SelfRep.Models.Financial.Expenses;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(HouseholdAndVehicles))]
public class HouseholdAndVehiclesDto : EntityDto<long>
{
    public long UserId { get; set; }

    public virtual ICollection<HouseholdAndVehiclesDetailsDto> HouseholdAndVehiclesList { get; set; }
}
