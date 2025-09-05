using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.Vehicles")]
public class Vehicle : Entity<long>
{
    public long UserId { get; set; }

    [DeleteBehavior(DeleteBehavior.Cascade)]
    public virtual ICollection<VehicleDetails> VehicleList { get; set; }
}
