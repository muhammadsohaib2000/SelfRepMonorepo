using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Questions.Dto.EmploymentType;

[AutoMapTo(typeof(EmploymentTypeRetired))]
[AutoMapFrom(typeof(EmploymentTypeRetired))]
public class EmploymentTypeRetiredDto: EntityDto<long>
{
    public bool PensionIncome { get; set; }
    public bool OtherIncome { get; set; }
    
    public double PensionIncomePayment { get; set; }
    public PaymentFrequency PensionPaymentFrequency { get; set; }
    public double OtherIncomePayment { get; set; }
    public PaymentFrequency OtherIncomePaymentFrequency { get; set; }
}
