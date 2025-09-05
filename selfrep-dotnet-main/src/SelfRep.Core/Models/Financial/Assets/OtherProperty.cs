using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.OtherProperty")]
public class OtherProperty : Entity<long>
{
    public long UserId { get; set; }

    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<OtherPropertyDetails> OtherPropertiesList { get; set; }
}
