using System.Collections.Generic;

namespace SelfRep.Business.Financial.LiabilitiesOnMarriageDate.Dto;

public class LiabilityOnMarriageAddModel
{
    public ICollection<LiabilityOnMarriageDetailsAddModel> Liabilities { get; set; }
}
