using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions.EmploymentType;

[Table("EmploymentType_NotEmployed")]
public class EmploymentTypeNotEmployed : Entity<long>
{
    public bool UnemploymentInsurance { get; set; }
    public bool SocialAssistance { get; set; }
    public bool DisabilityIncome { get; set; }
    public bool TrustBeneficiary { get; set; }
    public virtual EmploymentInformation EmploymentInformation { get; set; }
    
    public double InsuranceIncome { get; set; }
    public PaymentFrequency InsurancePaymentFrequency { get; set; }
    public double AssistanceIncome { get; set; }
    public PaymentFrequency AssistancePaymentFrequency { get; set; }
    public double DisabilityIncomePayment { get; set; }
    public PaymentFrequency DisabilityPaymentFrequency { get; set; }
    public double BeneficiaryIncome { get; set; }
    public PaymentFrequency BeneficiaryPaymentFrequency { get; set; }
}
