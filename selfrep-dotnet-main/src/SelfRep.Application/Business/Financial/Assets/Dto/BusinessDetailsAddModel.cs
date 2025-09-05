namespace SelfRep.Business.Financial.Assets.Dto;

public class BusinessDetailsAddModel
{
    public string CompanyName { get; set; }
    public string Interest { get; set; }
    public double EstimatedMarketValueOnMarriageDate { get; set; }
    public double EstimatedMarketValueOnValuationDate { get; set; }
    public double EstimatedMarketValueToday { get; set; }
}
