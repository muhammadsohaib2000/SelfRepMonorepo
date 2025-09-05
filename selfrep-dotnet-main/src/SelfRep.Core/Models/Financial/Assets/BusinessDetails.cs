using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Assets;

[Table("Financial.Assets.BusinessDetails")]
public class BusinessDetails : Entity<long>
{
    public string CompanyName { get; set; }
    public string Interest { get; set; }
    public double EstimatedMarketValueOnMarriageDate { get; set; }
    public double EstimatedMarketValueOnValuationDate { get; set; }
    public double EstimatedMarketValueToday { get; set; }
    public virtual Business Business { get; set; }
}
