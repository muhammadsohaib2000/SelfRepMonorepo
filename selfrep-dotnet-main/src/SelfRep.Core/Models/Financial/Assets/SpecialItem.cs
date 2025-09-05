using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.SpecialItems")]
public class SpecialItem: Entity<long>
{
    public long UserId { get; set; }
    
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<SpecialItemDetails> SpecialItems { get; set; }
}
