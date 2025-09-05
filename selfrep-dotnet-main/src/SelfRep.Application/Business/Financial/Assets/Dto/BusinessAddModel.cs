using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class BusinessAddModel
{
    public virtual ICollection<BusinessDetailsAddModel> BusinessList { get; set; }
}
