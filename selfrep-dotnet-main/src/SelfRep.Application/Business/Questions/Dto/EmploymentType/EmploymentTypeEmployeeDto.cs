using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Questions.Dto.EmploymentType;

[AutoMap(typeof(EmploymentTypeEmployee))]
public class EmploymentTypeEmployeeDto: EntityDto<long>
{
    public string EmployerName { get; set; }
    public string JobTitle { get; set; }
    public string EmployerAddress { get; set; }
    public PaymentFrequency PaymentFrequency { get; set; }
    
    public double Income { get; set; }
}
