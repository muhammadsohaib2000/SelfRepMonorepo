using System.Collections;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.BankAccounts")]
public class BankAccount : Entity<long>
{
    public long UserId { get; set; }

    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<BankAccountDetails> BankAccounts { get; set; }
}
