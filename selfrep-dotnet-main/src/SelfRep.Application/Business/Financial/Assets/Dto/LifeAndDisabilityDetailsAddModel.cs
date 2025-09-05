namespace SelfRep.Business.Financial.Assets.Dto;

public class LifeAndDisabilityDetailsAddModel
{
    public string Company { get; set; }
    public string Type { get; set; }
    public string PolicyNumber { get; set; }
    public string Owner { get; set; }
    public string Beneficiary { get; set; }
    public string FaceAmount { get; set; }
    public double CashSurrenderValueOnMarriageDate { get; set; }
    public double CashSurrenderValueOnValuationDate { get; set; }
    public double CashSurrenderValueToday { get; set; }
}
