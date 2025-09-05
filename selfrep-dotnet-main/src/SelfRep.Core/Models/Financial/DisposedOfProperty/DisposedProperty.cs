using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.DisposedOfProperty;

[Table("Financial.DisposedOfProperty.DisposedProperty")]
public class DisposedProperty : Entity<long>
{
    public long UserId { get; set; }

    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<DisposedPropertyDetails> DisposedProperties { get; set; }
}
