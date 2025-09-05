using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets.Dto;

[AutoMap(typeof(AssetsInOutOntario))]
public class AssetsInOutOntarioDto : EntityDto<long>
{
    public DateTimeOffset MarriageDate { get; set; }
    public DateTimeOffset SeparationDate { get; set; }
    public DateTimeOffset CohabitationDate { get; set; }
    
    public long Userid { get; set; }
}
