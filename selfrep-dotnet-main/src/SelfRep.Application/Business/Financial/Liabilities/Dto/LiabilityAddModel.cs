using System.Collections.Generic;

namespace SelfRep.Business.Financial.Liabilities.Dto;

public class LiabilityAddModel
{
    public virtual ICollection<LiabilityDetailsAddModel> Liabilities { get; set; }
}
