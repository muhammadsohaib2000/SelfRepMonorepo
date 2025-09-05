using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions.EmploymentType;

[Table("EmploymentType_Retired")]
public class EmploymentTypeRetired: Entity<long>
{
    public bool PensionIncome { get; set; }
    public bool OtherIncome { get; set; }
    public virtual EmploymentInformation EmploymentInformation { get; set; }
    
    public double PensionIncomePayment { get; set; }
    public PaymentFrequency PensionPaymentFrequency { get; set; }
    public double OtherIncomePayment { get; set; }
    public PaymentFrequency OtherIncomePaymentFrequency { get; set; }
}
