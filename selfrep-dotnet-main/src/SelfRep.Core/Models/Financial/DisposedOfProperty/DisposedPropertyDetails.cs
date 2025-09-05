using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.DisposedOfProperty;

[Table("Financial.DisposedOfProperty.DisposedPropertyDetails")]
public class DisposedPropertyDetails : Entity<long>
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double Value { get; set; }
    public virtual DisposedProperty DisposedProperty { get; set; }
}
