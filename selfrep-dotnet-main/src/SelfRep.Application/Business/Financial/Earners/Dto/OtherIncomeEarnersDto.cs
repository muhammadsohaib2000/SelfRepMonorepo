using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Earners;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Financial.Earners.Dto;

[AutoMap(typeof(OtherIncomeEarners))]
public class OtherIncomeEarnersDto : EntityDto<long>
{
    public bool AnyOtherIncomeEarners { get; set; }

    public bool DoYouLiveAlone { get; set; }
    public string[] AdultList { get; set; }
    public string[] ChildList { get; set; }

    public WorkAt PartnerWorksAt { get; set; }

    public double PartnerEarnings { get; set; }
    public PaymentFrequency PartnerPaymentFrequency { get; set; }
    public bool PartnerHasNoIncome { get; set; }

    public double? ContributionAmount { get; set; }
    public PaymentFrequency ContributionPaymentFrequency { get; set; }

    public long UserId { get; set; }
}
