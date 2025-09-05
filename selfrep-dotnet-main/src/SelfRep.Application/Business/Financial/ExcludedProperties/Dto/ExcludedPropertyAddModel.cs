using System.Collections.Generic;

namespace SelfRep.Business.Financial.ExcludedProperties.Dto;

public class ExcludedPropertyAddModel
{
    public ICollection<ExcludedPropertyDetailsAddModel> Properties { get; set; }
}
