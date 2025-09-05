using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class SpecialItemAddModel
{
    public virtual ICollection<SpecialItemDetailsAddModel> SpecialItems { get; set; }
}
