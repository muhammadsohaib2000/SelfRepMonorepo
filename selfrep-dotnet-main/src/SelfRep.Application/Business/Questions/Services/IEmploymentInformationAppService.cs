using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;
using SelfRep.Business.Questions.Dto.EmploymentType;
using SelfRep.Models.Questions;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Questions.Services;

public interface IEmploymentInformationAppService
{
    // MAIN ENTITY
    public Task<EmploymentInformationDto> GetByUserIdAsync(long userId, EmpInfoType? type);
    public Task<EmploymentInformationDto> GetAsync(EmpInfoType? type);
    public Task<EmploymentInformationDto> GetByIdAsync(long id);
    public Task<EmploymentInformationDto> CreateAsync(EmploymentInformationDto employmentInformationDto);
    public Task<EmploymentInformationDto> UpdateAsync(EmploymentInformationDto employmentInformationDto);
    public Task<bool> DeleteByUserId(long userId);
    
    // // TYPE :: EMPLOYEE
    // public Task<EmploymentTypeEmployeeDto> GetTypeEmployeeById(long id);
    // public Task<EmploymentTypeEmployeeDto> CreateTypeEmployee(EmploymentTypeEmployeeDto employmentTypeEmployeeDto);
    // public Task<EmploymentTypeEmployeeDto> UpdateTypeEmployee(EmploymentTypeEmployeeDto employmentTypeEmployeeDto);
    // public Task<EmploymentTypeEmployeeDto> DeleteTypeEmployee(EmploymentTypeEmployeeDto employmentTypeEmployeeDto);
    //
    // // TYPE :: SELF EMPLOYED
    // public Task<EmploymentTypeSelfEmployeeDto> GetTypeSelfEmployeeById(long id);
    // public Task<EmploymentTypeSelfEmployeeDto> CreateTypeSelfEmployee(EmploymentTypeSelfEmployeeDto employmentTypeSelfEmployeeDto);
    // public Task<EmploymentTypeSelfEmployeeDto> UpdateTypeSelfEmployee(EmploymentTypeSelfEmployeeDto employmentTypeSelfEmployeeDto);
    // public Task<EmploymentTypeSelfEmployeeDto> DeleteTypeSelfEmployee(EmploymentTypeSelfEmployeeDto employmentTypeSelfEmployeeDto);
    //
    // // TYPE :: NOT EMPLOYED
    // public Task<EmploymentTypeNotEmployedDto> GetTypeNotEmployedById(long id);
    // public Task<EmploymentTypeNotEmployedDto> CreateTypeNotEmployed(EmploymentTypeNotEmployedDto employmentTypeNotEmployedDto);
    // public Task<EmploymentTypeNotEmployedDto> UpdateTypeNotEmployed(EmploymentTypeNotEmployedDto employmentTypeNotEmployedDto);
    // public Task<EmploymentTypeNotEmployedDto> DeleteTypeNotEmployed(EmploymentTypeNotEmployedDto employmentTypeNotEmployedDto);
    //
    // // TYPE :: RETIRED
    // public Task<EmploymentTypeRetiredDto> GetTypeRetiredById(long id);
    // public Task<EmploymentTypeRetiredDto> CreateTypeRetired(EmploymentTypeRetiredDto employmentTypeRetiredDto);
    // public Task<EmploymentTypeRetiredDto> UpdateTypeRetired(EmploymentTypeRetiredDto employmentTypeRetiredDto);
    // public Task<EmploymentTypeRetiredDto> DeleteTypeRetired(EmploymentTypeRetiredDto employmentTypeRetiredDto);

}
