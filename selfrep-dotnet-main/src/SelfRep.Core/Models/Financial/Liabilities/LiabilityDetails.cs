using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Liabilities;

[Table("Financial.Liabilities.LiabilityDetails")]
public class LiabilityDetails : Entity<long>
{
    public string Category { get; set; }
    public string Details { get; set; }

    public double AmountOwingOnMarriageDate { get; set; }
    public double AmountOwingOnValuationDate { get; set; }
    public double AmountOwingToday { get; set; }
    
    public virtual Liability Liability { get; set; }
}
