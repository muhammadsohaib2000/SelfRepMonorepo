using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.Properties")]
public class Property : Entity<long>
{
    public string Address { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
    
    public virtual Land Land { get; set; }
}
