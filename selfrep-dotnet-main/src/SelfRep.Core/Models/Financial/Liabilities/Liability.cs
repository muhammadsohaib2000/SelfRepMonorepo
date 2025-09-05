using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Liabilities;

[Table("Financial.Liabilities.Liability")]
public class Liability : Entity<long>
{
    public long UserId { get; set; }
    
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<LiabilityDetails> Liabilities { get; set; }
}
