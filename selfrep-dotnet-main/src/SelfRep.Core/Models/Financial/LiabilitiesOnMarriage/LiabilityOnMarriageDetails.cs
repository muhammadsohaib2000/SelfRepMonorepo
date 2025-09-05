using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.LiabilitiesOnMarriage;

[Table("Financial.LiabilitiesOnMarriage.LiabilityDetails")]
public class LiabilityOnMarriageDetails : Entity<long>
{
    public string CategoryAndDetails { get; set; }
    public double AssetsValueOnMarriageDate { get; set; }
    public double LiabilitiesValueOnMarriageDate { get; set; }
    public virtual LiabilityOnMarriage LiabilityOnMarriage { get; set; }
}
