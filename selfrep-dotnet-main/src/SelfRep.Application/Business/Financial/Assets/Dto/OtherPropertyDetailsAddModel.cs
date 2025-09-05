namespace SelfRep.Business.Financial.Assets.Dto;

public class OtherPropertyDetailsAddModel
{
    public string Category { get; set; }
    public string Details { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
}
