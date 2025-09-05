namespace SelfRep.Business.Financial.Liabilities.Dto;

public class LiabilityDetailsAddModel
{
    public string Category { get; set; }
    public string Details { get; set; }

    public double AmountOwingOnMarriageDate { get; set; }
    public double AmountOwingOnValuationDate { get; set; }
    public double AmountOwingToday { get; set; }
}
