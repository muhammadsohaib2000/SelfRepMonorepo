using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.HouseholdAndVehiclesDetails")]
public class HouseholdAndVehiclesDetails : Entity<long>
{
    public string Name { get; set; }
    public string Description { get; set; }

    public bool IsInYourPossession { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
    public virtual HouseholdAndVehicles HouseholdAndVehicles { get; set; }
}
