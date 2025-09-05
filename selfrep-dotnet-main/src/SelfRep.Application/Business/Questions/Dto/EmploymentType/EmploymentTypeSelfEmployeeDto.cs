using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Questions.Dto.EmploymentType;

[AutoMapTo(typeof(EmploymentTypeSelfEmployee))]
[AutoMapFrom(typeof(EmploymentTypeSelfEmployee))]
public class EmploymentTypeSelfEmployeeDto : EntityDto<long>
{
    public string CompanyName { get; set; }
    public bool MultipleOwners { get; set; }
    public double OwnershipPercent { get; set; }
    public bool SoleProprietorship { get; set; }
    public bool Partnership { get; set; }
    public bool Incorporation { get; set; }
    
    public double Income { get; set; }
    public PaymentFrequency PaymentFrequency { get; set; }
}
