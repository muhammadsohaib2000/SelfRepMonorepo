using System;

namespace SelfRep.Business.Financial.Assets.Dto;

public class AssetsInOutOntarioAddModel
{
    public DateTimeOffset MarriageDate { get; set; }
    public DateTimeOffset SeparationDate { get; set; }
    public DateTimeOffset CohabitationDate { get; set; }
}
