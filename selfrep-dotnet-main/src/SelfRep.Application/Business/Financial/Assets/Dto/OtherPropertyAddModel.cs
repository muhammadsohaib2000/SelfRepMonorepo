using System.Collections.Generic;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

public class OtherPropertyAddModel
{
    public virtual ICollection<OtherPropertyDetailsAddModel> OtherPropertiesList { get; set; }
}
