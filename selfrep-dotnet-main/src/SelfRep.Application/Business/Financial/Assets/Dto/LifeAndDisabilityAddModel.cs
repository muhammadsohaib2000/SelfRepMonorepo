using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class LifeAndDisabilityAddModel
{
    public virtual ICollection<LifeAndDisabilityDetailsAddModel> LifeAndDisabilitiesList { get; set; }
}
