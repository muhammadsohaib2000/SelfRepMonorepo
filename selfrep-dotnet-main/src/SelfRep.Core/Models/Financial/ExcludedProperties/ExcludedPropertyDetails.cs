using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.ExcludedProperties;

[Table("Financial.ExcludedProperties.PropertyDetails")]
public class ExcludedPropertyDetails : Entity<long>
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double ValueOnValuationDate { get; set; }
    public virtual ExcludedProperty ExcludedProperty { get; set; }
}
