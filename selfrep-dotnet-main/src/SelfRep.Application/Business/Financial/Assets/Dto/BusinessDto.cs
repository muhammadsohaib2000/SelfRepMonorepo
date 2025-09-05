using System.Collections.Generic;
using Abp.AutoMapper;
using Abp.Domain.Entities;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(Models.Financial.Assets.Business))]
public class BusinessDto : Entity<long>
{
    public long UserId { get; set; }
    public virtual ICollection<BusinessDetailsDto> BusinessList { get; set; }
}
