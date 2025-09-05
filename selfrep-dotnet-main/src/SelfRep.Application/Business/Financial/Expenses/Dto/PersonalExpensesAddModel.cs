namespace SelfRep.Business.Financial.Expenses.Dto;

public class PersonalExpensesAddModel
{
    public string Expense { get; set; }
    public double Value { get; set; }
    public long userId { get; set; }
}
