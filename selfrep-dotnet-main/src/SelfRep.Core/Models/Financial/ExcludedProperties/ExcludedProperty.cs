using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.ExcludedProperties;

[Table("Financial.ExcludedProperties.Properties")]
public class ExcludedProperty : Entity<long>
{
    public long UserId { get; set; }
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public ICollection<ExcludedPropertyDetails> Properties { get; set; }
}
