using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class MoneyOwedAddModel
{
    public virtual ICollection<MoneyOwedDetailsAddModel> MoneyOwedList { get; set; }
}
