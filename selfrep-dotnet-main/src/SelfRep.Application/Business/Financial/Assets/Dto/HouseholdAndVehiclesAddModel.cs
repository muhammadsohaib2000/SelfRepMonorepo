using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class HouseholdAndVehiclesAddModel
{
    public virtual ICollection<HouseholdAndVehiclesDetailsAddModel> HouseholdAndVehiclesList { get; set; }
}
