using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class VehicleAddModel
{
    public virtual ICollection<VehicleDetailsAddModel> VehicleList { get; set; }
}
