using System.Collections.Generic;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(JewelryAndEquipment))]
public class JewelryAndEquipmentDto : EntityDto<long>
{
    public long UserId { get; set; }
    public virtual ICollection<JewelryAndEquipmentDetailsDto> JewelryAndEquipmentList { get; set; }
}
