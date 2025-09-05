using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.Business")]
public class Business : Entity<long>
{
    public long UserId { get; set; }
    
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<BusinessDetails> BusinessList { get; set; }
}
