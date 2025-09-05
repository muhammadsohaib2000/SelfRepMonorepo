using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.OtherPropertyDetails")]
public class OtherPropertyDetails : Entity<long>
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
    public virtual OtherProperty OtherProperty { get; set; }
}
