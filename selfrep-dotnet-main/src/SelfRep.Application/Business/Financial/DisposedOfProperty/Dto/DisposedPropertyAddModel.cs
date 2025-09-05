using System.Collections.Generic;

namespace SelfRep.Business.Financial.DisposedOfProperty.Dto;

public class DisposedPropertyAddModel
{
    public ICollection<DisposedPropertyDetailsAddModel> Properties { get; set; }
}
