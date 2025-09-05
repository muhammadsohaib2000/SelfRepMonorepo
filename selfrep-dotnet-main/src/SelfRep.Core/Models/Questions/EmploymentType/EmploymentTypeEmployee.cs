using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions.EmploymentType;

[Table("EmploymentType_Employee")]
public class EmploymentTypeEmployee : Entity<long>
{
    public string EmployerName { get; set; }
    public string JobTitle { get; set; }
    public string EmployerAddress { get; set; }
    public PaymentFrequency PaymentFrequency { get; set; }
    public virtual EmploymentInformation EmploymentInformation { get; set; }
    public long EmploymentInformationId { get; set; }

    public double Income { get; set; }
}

public enum PaymentFrequency
{
    Weekly, BiWeekly, Monthly
}
