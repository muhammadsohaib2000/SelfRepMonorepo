using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Income;

[Table("Financial.Income.IncomeSource")]
public class IncomeSource : Entity<long>
{
    public string Source { get; set; }
    public double Amount { get; set; }
    
    public IncomeInformation IncomeInformation { get; set; }
}
