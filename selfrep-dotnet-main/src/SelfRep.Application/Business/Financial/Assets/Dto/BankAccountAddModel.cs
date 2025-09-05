using System.Collections.Generic;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

public class BankAccountAddModel
{
    public virtual ICollection<BankAccountDetailsAddModel> BankAccounts { get; set; }
}
