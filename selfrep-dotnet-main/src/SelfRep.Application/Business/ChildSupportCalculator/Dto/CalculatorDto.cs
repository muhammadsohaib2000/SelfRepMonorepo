namespace SelfRep.Business.ChildSupportCalculator.Dto;

public enum Province
{
    AB,
    BC,
    MB,
    NB,
    NL,
    NT,
    NS,
    NU,
    ON,
    PE,
    QC,
    SK,
    YT,
}

public enum ChildCustody
{
    Shared, You, Spouse
}

public class CalculatorInputDto
{
    public decimal YourIncome { get; set; }
    public decimal SpouseIncome { get; set; }

    public Province YourResidence { get; set; }
    public Province SpouseResidence { get; set; }

    public ChildCustody[] ChildrenCustody { get; set; }
}

public class CalculatorOutputDto
{
    public string Message { get; set; }
}
