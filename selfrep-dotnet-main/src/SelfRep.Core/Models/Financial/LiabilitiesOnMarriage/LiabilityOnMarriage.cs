using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.LiabilitiesOnMarriage;

[Table("Financial.LiabilitiesOnMarriage.Liability")]
public class LiabilityOnMarriage : Entity<long>
{
    public long UserId { get; set; }
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<LiabilityOnMarriageDetails> Liabilities { get; set; }
}
