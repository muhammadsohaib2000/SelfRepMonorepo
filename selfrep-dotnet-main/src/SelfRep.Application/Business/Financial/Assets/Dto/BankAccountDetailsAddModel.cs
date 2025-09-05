namespace SelfRep.Business.Financial.Assets.Dto;

public class BankAccountDetailsAddModel
{
    public string Category { get; set; }
    public string Institution { get; set; }
    public string Description { get; set; }
    public string AccountNumber { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
}
