using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Income;

[Table("Financial.Income.OtherBenefits")]
public class OtherBenefit : Entity<long>
{
    public string Item { get; set; }
    public string Details { get; set; }
    public double YearlyMarketValue { get; set; }
    public virtual IncomeInformation IncomeInformation { get; set; }
}
