using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions.EmploymentType;

[Table("EmploymentType_SelfEmployee")]
public class EmploymentTypeSelfEmployee : Entity<long>
{
    public string CompanyName { get; set; }
    public bool MultipleOwners { get; set; }
    public double? OwnershipPercent { get; set; }
    public bool SoleProprietorship { get; set; }
    public bool Partnership { get; set; }
    public bool Incorporation { get; set; }
    public virtual EmploymentInformation EmploymentInformation { get; set; }

    public double Income { get; set; }
    public PaymentFrequency PaymentFrequency { get; set; }
}
