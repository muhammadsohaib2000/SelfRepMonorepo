namespace SelfRep.Business.Financial.Assets.Dto;

public class HouseholdAndVehiclesDetailsAddModel
{
    public string Name { get; set; }
    public string Description { get; set; }

    public bool IsInYourPossession { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
}
