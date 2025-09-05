using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Models.Financial.Earners;

[Table("Financial.Earners.OtherIncomeEarners")]
public class OtherIncomeEarners : Entity<long>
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

public enum WorkAt
{
    Office, Home
}
