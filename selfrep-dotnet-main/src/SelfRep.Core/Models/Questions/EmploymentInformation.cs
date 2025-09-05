using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using JetBrains.Annotations;
using SelfRep.Authorization.Users;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Models.Questions;

[Table("Question_EmploymentInformation")]
public class EmploymentInformation : Entity<long>
{
    public EmpType EmploymentStatus { get; set; }
    public EmpInfoType EmploymentInformationType {get; set; }
    public long UserId { get; set; }

    public long? EmploymentTypeEmployeeId { get; set; }
    public long? EmploymentTypeSelfEmployedId { get; set; }
    public long? EmploymentTypeNotEmployedId { get; set; }
    public long? EmploymentTypeRetiredId { get; set; }

    [CanBeNull] public virtual EmploymentTypeEmployee EmploymentTypeEmployee { get; set; }
    [CanBeNull] public virtual EmploymentTypeSelfEmployee EmploymentTypeSelfEmployee { get; set; }
    [CanBeNull] public virtual EmploymentTypeNotEmployed EmploymentTypeNotEmployed { get; set; }
    [CanBeNull] public virtual EmploymentTypeRetired EmploymentTypeRetired { get; set; }
}

public enum EmpType
{
    Employee, SelfEmployed, NotEmployed, Retired
}

public enum EmpInfoType
{
    Customer, Respondent
}
