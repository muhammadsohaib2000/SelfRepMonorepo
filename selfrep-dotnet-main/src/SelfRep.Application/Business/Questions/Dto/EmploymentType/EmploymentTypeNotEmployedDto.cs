using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Questions.Dto.EmploymentType;

[AutoMapTo(typeof(EmploymentTypeNotEmployed))]
[AutoMapFrom(typeof(EmploymentTypeNotEmployed))]
public class EmploymentTypeNotEmployedDto:EntityDto<long>
{
    public bool UnemploymentInsurance { get; set; }
    public bool SocialAssistance { get; set; }
    public bool DisabilityIncome { get; set; }
    public bool TrustBeneficiary { get; set; }
    
    public double InsuranceIncome { get; set; }
    public PaymentFrequency InsurancePaymentFrequency { get; set; }
    public double AssistanceIncome { get; set; }
    public PaymentFrequency AssistancePaymentFrequency { get; set; }
    public double DisabilityIncomePayment { get; set; }
    public PaymentFrequency DisabilityPaymentFrequency { get; set; }
    public double BeneficiaryIncome { get; set; }
    public PaymentFrequency BeneficiaryPaymentFrequency { get; set; }
}
