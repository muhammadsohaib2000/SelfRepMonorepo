namespace SelfRep.Business.Financial.Assets.Dto;

public class MoneyOwedDetailsAddModel
{
    public string Details { get; set; }
    public double AmountOwedOnMarriageDate { get; set; }
    public double AmountOwedOnValuationDate { get; set; }
    public double AmountOwedToday { get; set; }
}   
