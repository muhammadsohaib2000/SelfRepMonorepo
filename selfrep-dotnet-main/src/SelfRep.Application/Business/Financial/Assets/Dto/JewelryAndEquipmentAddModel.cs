using System.Collections.Generic;

namespace SelfRep.Business.Financial.Assets.Dto;

public class JewelryAndEquipmentAddModel
{
    public virtual ICollection<JewelryAndEquipmentDetailsAddModel> JewelryAndEquipmentList { get; set; }
}
