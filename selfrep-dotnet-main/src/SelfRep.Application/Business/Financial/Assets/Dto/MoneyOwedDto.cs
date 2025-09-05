using System.Collections.Generic;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(MoneyOwed))]
public class MoneyOwedDto
{
    public long UserId { get; set; }
    public virtual ICollection<MoneyOwedDetailsDto> MoneyOwedList { get; set; }
}
