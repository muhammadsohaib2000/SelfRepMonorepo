using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.MoneyOwedDetails")]
public class MoneyOwedDetails : Entity<long>
{
    public string Details { get; set; }
    public double AmountOwedOnMarriageDate { get; set; }
    public double AmountOwedOnValuationDate { get; set; }
    public double AmountOwedToday { get; set; }
    public virtual MoneyOwed MoneyOwed { get; set; }
}
