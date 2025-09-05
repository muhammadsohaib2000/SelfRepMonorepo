using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Business.Questions.Dto.EmploymentType;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Dto;

[AutoMap(typeof(EmploymentInformation))]
public class EmploymentInformationDto : EntityDto<long>
{
    public EmpType EmploymentStatus { get; set; }
    public EmpInfoType EmploymentInformationType {get; set; }
    public long UserId { get; set; }

    public long? EmploymentTypeEmployeeId { get; set; }
    public long? EmploymentTypeSelfEmployedId { get; set; }
    public long? EmploymentTypeNotEmployedId { get; set; }
    public long? EmploymentTypeRetiredId { get; set; }

    public virtual EmploymentTypeEmployeeDto? EmploymentTypeEmployee { get; set; }
    public virtual EmploymentTypeSelfEmployeeDto? EmploymentTypeSelfEmployee { get; set; }
    public virtual EmploymentTypeNotEmployedDto? EmploymentTypeNotEmployed { get; set; }
    public virtual EmploymentTypeRetiredDto? EmploymentTypeRetired { get; set; }
}
