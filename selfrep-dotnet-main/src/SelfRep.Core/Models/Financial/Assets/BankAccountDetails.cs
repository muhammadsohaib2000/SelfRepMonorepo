using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.BankAccountDetails")]
public class BankAccountDetails : Entity<long>
{
    public string Category { get; set; }
    public string Institution { get; set; }
    public string Description { get; set; }
    public string AccountNumber { get; set; }
    public double EstimatedValueOnMarriageDate { get; set; }
    public double EstimatedValueOnValuationDate { get; set; }
    public double EstimatedValueToday { get; set; }
    public virtual BankAccount BankAccount { get; set; }
}
