using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.AssetsInOutOntario")]
public class AssetsInOutOntario : Entity<long>
{
    public DateTimeOffset MarriageDate { get; set; }
    public DateTimeOffset SeparationDate { get; set; }
    public DateTimeOffset CohabitationDate { get; set; }
    
    public long Userid { get; set; }
}
