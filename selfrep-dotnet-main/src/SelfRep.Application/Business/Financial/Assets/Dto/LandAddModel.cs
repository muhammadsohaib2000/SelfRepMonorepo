using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class LandAddModel
{
    public ICollection<PropertyAddModel> Properties { get; set; }
}
