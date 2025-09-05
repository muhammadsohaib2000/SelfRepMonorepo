using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Expenses;

[Table("Financial.Expenses.MonthlyDeductions")]
public class MonthlyDeductions : Entity<long>
{
    public string Expense { get; set; }
    public double Value { get; set; }

    public long UserId { get; set; }
}
