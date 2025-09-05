using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Diagnostics.CodeAnalysis;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.Lands")]
public class Land : Entity<long>
{
    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<Property> Properties { get; set; }

    public long UserId { get; set; }
}
