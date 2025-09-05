using System;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Abp.Runtime.Session;
using Castle.Core.Logging;
using Intuit.Ipp.Exception;
using SelfRep.Business.Questions.Dto;
using SelfRep.Business.Questions.Dto.EmploymentType;
using SelfRep.Models.Financial.Income;
using SelfRep.Models.Questions;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Business.Questions.Services;

public class EmploymentInformationAppService : SelfRepAppServiceBase, IEmploymentInformationAppService
{
    private readonly IRepository<EmploymentInformation, long> _repository;

    private readonly IRepository<EmploymentTypeEmployee, long> _typeEmployeeRepository;
    private readonly IRepository<EmploymentTypeSelfEmployee, long> _typeSelfEmployeeRepository;
    private readonly IRepository<EmploymentTypeNotEmployed, long> _typeNotEmployedRepository;
    private readonly IRepository<EmploymentTypeRetired, long> _typeRetiredRepository;
    private readonly IAbpSession _abpSession;
    private readonly IRepository<IncomeInformation, long> _incomeInformationRepository;

    public EmploymentInformationAppService(
        IRepository<EmploymentInformation, long> repository,
        IRepository<EmploymentTypeEmployee, long> typeEmployeeRepository,
        IRepository<EmploymentTypeSelfEmployee, long> typeSelfEmployeeRepository,
        IRepository<EmploymentTypeNotEmployed, long> typeNotEmployedRepository,
        IRepository<EmploymentTypeRetired, long> typeRetiredRepository,
        IAbpSession abpSession,
        IRepository<IncomeInformation, long> incomeInformationRepository)
    {
        _repository = repository;
        _typeEmployeeRepository = typeEmployeeRepository;
        _typeSelfEmployeeRepository = typeSelfEmployeeRepository;
        _typeNotEmployedRepository = typeNotEmployedRepository;
        _typeRetiredRepository = typeRetiredRepository;
        _abpSession = abpSession;
        _incomeInformationRepository = incomeInformationRepository;
    }

    #region Employment Information

    public async Task<EmploymentInformationDto> GetByUserIdAsync(long userId, EmpInfoType? type)
    {
        return await GetEmploymentInformationByUserId(userId, type);
    }

    private async Task<EmploymentInformationDto> GetEmploymentInformationByUserId(long userId, EmpInfoType? type)
    {
        var result =
            ObjectMapper.Map<EmploymentInformationDto>(
                await _repository.FirstOrDefaultAsync(
                    e => type.HasValue
                        ? e.UserId == userId && e.EmploymentInformationType == type
                        : e.UserId == userId));
        if (result == null)
        {
            return null;
        }

        switch (result.EmploymentStatus)
        {
            case EmpType.Employee:
                if (result.EmploymentTypeEmployeeId != null)
                {
                    result.EmploymentTypeEmployee = ObjectMapper.Map<EmploymentTypeEmployeeDto>(
                        await _typeEmployeeRepository.GetAsync(result.EmploymentTypeEmployeeId.Value));
                }

                break;
            case EmpType.SelfEmployed:
                if (result.EmploymentTypeSelfEmployedId != null)
                {
                    result.EmploymentTypeSelfEmployee = ObjectMapper.Map<EmploymentTypeSelfEmployeeDto>(
                        await _typeSelfEmployeeRepository.GetAsync(result.EmploymentTypeSelfEmployedId.Value));
                }

                break;
            case EmpType.NotEmployed:
                if (result.EmploymentTypeNotEmployedId != null)
                {
                    result.EmploymentTypeNotEmployed = ObjectMapper.Map<EmploymentTypeNotEmployedDto>(
                        await _typeNotEmployedRepository.GetAsync(result.EmploymentTypeNotEmployedId.Value));
                }

                break;
            case EmpType.Retired:
                if (result.EmploymentTypeRetiredId != null)
                {
                    result.EmploymentTypeRetired = ObjectMapper.Map<EmploymentTypeRetiredDto>(
                        await _typeRetiredRepository.GetAsync(result.EmploymentTypeRetiredId.Value));
                }

                break;
            default:
                throw new ArgumentOutOfRangeException();
        }

        return result;
    }

    public async Task<EmploymentInformationDto> GetAsync(EmpInfoType? type)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return
            await GetEmploymentInformationByUserId(AbpSession.UserId.Value, type);
    }

    public async Task<EmploymentInformationDto> GetByIdAsync(long id)
    {
        return ObjectMapper.Map<EmploymentInformationDto>(await _repository.GetAsync(id));
    }

    public async Task<EmploymentInformationDto> CreateAsync(EmploymentInformationDto employmentInformationDto)
    {
        var input = new EmploymentInformation()
        {
            EmploymentStatus = employmentInformationDto.EmploymentStatus,
            UserId = employmentInformationDto.UserId,
            EmploymentInformationType = employmentInformationDto.EmploymentInformationType
        };

        switch (employmentInformationDto.EmploymentStatus)
        {
            case EmpType.Employee:
                var etEmployee = employmentInformationDto.EmploymentTypeEmployee;
                if (etEmployee != null)
                {
                    input.EmploymentTypeEmployee = new EmploymentTypeEmployee
                    {
                        EmployerAddress = etEmployee.EmployerAddress,
                        EmployerName = etEmployee.EmployerName,
                        JobTitle = etEmployee.JobTitle,
                        PaymentFrequency = etEmployee.PaymentFrequency,
                        Income = etEmployee.Income
                    };
                }

                break;
            case EmpType.SelfEmployed:
                var etSelf = employmentInformationDto.EmploymentTypeSelfEmployee;
                if (etSelf != null)
                {
                    input.EmploymentTypeSelfEmployee = new EmploymentTypeSelfEmployee
                    {
                        Incorporation = etSelf.Incorporation,
                        Partnership = etSelf.Partnership,
                        CompanyName = etSelf.CompanyName,
                        MultipleOwners = etSelf.MultipleOwners,
                        OwnershipPercent = etSelf.OwnershipPercent,
                        SoleProprietorship = etSelf.SoleProprietorship,
                        Income = etSelf.Income,
                        PaymentFrequency = etSelf.PaymentFrequency
                    };
                }

                break;
            case EmpType.NotEmployed:
                var etNot = employmentInformationDto.EmploymentTypeNotEmployed;
                if (etNot != null)
                {
                    input.EmploymentTypeNotEmployed = new EmploymentTypeNotEmployed
                    {
                        DisabilityIncome = etNot.DisabilityIncome,
                        DisabilityIncomePayment = etNot.DisabilityIncomePayment,
                        DisabilityPaymentFrequency = etNot.DisabilityPaymentFrequency,
                        SocialAssistance = etNot.SocialAssistance,
                        AssistanceIncome = etNot.AssistanceIncome,
                        AssistancePaymentFrequency = etNot.AssistancePaymentFrequency,
                        TrustBeneficiary = etNot.SocialAssistance,
                        BeneficiaryIncome = etNot.BeneficiaryIncome,
                        BeneficiaryPaymentFrequency = etNot.BeneficiaryPaymentFrequency,
                        UnemploymentInsurance = etNot.UnemploymentInsurance,
                        InsuranceIncome = etNot.InsuranceIncome,
                        InsurancePaymentFrequency = etNot.InsurancePaymentFrequency
                    };
                }

                break;
            case EmpType.Retired:
                var etRetired = employmentInformationDto.EmploymentTypeRetired;
                if (etRetired != null)
                {
                    input.EmploymentTypeRetired = new EmploymentTypeRetired
                    {
                        OtherIncome = etRetired.OtherIncome,
                        OtherIncomePayment = etRetired.OtherIncomePayment,
                        OtherIncomePaymentFrequency = etRetired.OtherIncomePaymentFrequency,
                        PensionIncome = etRetired.PensionIncome,
                        PensionIncomePayment = etRetired.PensionIncomePayment,
                        PensionPaymentFrequency = etRetired.PensionPaymentFrequency
                    };
                }

                break;
        }

        var result = await _repository.InsertAsync(input);

        if (employmentInformationDto.EmploymentStatus == EmpType.Employee) {
            var etEmployee = employmentInformationDto.EmploymentTypeEmployee;
            var incomeInformation = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);
            if (incomeInformation == null)
            {
                incomeInformation = new IncomeInformation()
                {
                    UserId = (long)AbpSession.UserId,
                    EmployerName = etEmployee.EmployerName ?? string.Empty,
                    EmployerAddress = etEmployee.EmployerAddress ?? string.Empty,
                    EmploymentStatus = EmploymentStatus.Employee,
                };

                await _incomeInformationRepository.InsertAsync(incomeInformation);
            }
            else
            {
                incomeInformation.EmployerName = etEmployee.EmployerName ?? string.Empty;
                incomeInformation.EmployerAddress = etEmployee.EmployerAddress ?? string.Empty;
                incomeInformation.EmploymentStatus = EmploymentStatus.Employee;
                await _incomeInformationRepository.UpdateAsync(incomeInformation);
            }
        }

        if (employmentInformationDto.EmploymentStatus == EmpType.SelfEmployed)
        {
            var etSelf = employmentInformationDto.EmploymentTypeSelfEmployee;
            var incomeInformation = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);
            if (incomeInformation == null)
            {
                incomeInformation = new IncomeInformation()
                {
                    UserId = (long)AbpSession.UserId,
                    EmployerName = etSelf.CompanyName ?? string.Empty,
                    EmploymentStatus = EmploymentStatus.SelfEmployee,

                };
                await _incomeInformationRepository.InsertAsync(incomeInformation);
            }
            else
            {
                incomeInformation.EmployerName = etSelf.CompanyName ?? string.Empty;
                incomeInformation.EmploymentStatus = EmploymentStatus.SelfEmployee;
                await _incomeInformationRepository.UpdateAsync(incomeInformation);
            }
        }

        if (employmentInformationDto.EmploymentStatus == EmpType.NotEmployed)
        {
            var incomeInformation = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);
            if (incomeInformation == null)
            {
                incomeInformation = new IncomeInformation()
                {
                    UserId = (long)AbpSession.UserId,
                    EmploymentStatus = EmploymentStatus.NotEmployed,

                };
                await _incomeInformationRepository.InsertAsync(incomeInformation);
            }
            else
            {
                incomeInformation.EmploymentStatus = EmploymentStatus.NotEmployed;
                await _incomeInformationRepository.UpdateAsync(incomeInformation);
            }
        }

        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<EmploymentInformationDto>(result);
    }

    public async Task<EmploymentInformationDto> UpdateAsync(EmploymentInformationDto employmentInformationDto)
    {
        await _repository.DeleteAsync(x => x.UserId == _abpSession.UserId);
        await CurrentUnitOfWork.SaveChangesAsync();

        var input = new EmploymentInformation()
        {
            EmploymentStatus = employmentInformationDto.EmploymentStatus,
            UserId = employmentInformationDto.UserId,
            EmploymentInformationType = employmentInformationDto.EmploymentInformationType
        };

        switch (employmentInformationDto.EmploymentStatus)
        {
            case EmpType.Employee:
                var etEmployee = employmentInformationDto.EmploymentTypeEmployee;
                if (etEmployee != null)
                {
                    input.EmploymentTypeEmployee = new EmploymentTypeEmployee
                    {
                        EmployerAddress = etEmployee.EmployerAddress,
                        EmployerName = etEmployee.EmployerName,
                        JobTitle = etEmployee.JobTitle,
                        PaymentFrequency = etEmployee.PaymentFrequency,
                        Income = etEmployee.Income
                    };
                }

                break;
            case EmpType.SelfEmployed:
                var etSelf = employmentInformationDto.EmploymentTypeSelfEmployee;
                if (etSelf != null)
                {
                    input.EmploymentTypeSelfEmployee = new EmploymentTypeSelfEmployee
                    {
                        Incorporation = etSelf.Incorporation,
                        Partnership = etSelf.Partnership,
                        CompanyName = etSelf.CompanyName,
                        MultipleOwners = etSelf.MultipleOwners,
                        OwnershipPercent = etSelf.OwnershipPercent,
                        SoleProprietorship = etSelf.SoleProprietorship,
                        Income = etSelf.Income,
                        PaymentFrequency = etSelf.PaymentFrequency
                    };
                }

                break;
            case EmpType.NotEmployed:
                var etNot = employmentInformationDto.EmploymentTypeNotEmployed;
                if (etNot != null)
                {
                    input.EmploymentTypeNotEmployed = new EmploymentTypeNotEmployed
                    {
                        DisabilityIncome = etNot.DisabilityIncome,
                        DisabilityIncomePayment = etNot.DisabilityIncomePayment,
                        DisabilityPaymentFrequency = etNot.DisabilityPaymentFrequency,
                        SocialAssistance = etNot.SocialAssistance,
                        AssistanceIncome = etNot.AssistanceIncome,
                        AssistancePaymentFrequency = etNot.AssistancePaymentFrequency,
                        TrustBeneficiary = etNot.SocialAssistance,
                        BeneficiaryIncome = etNot.BeneficiaryIncome,
                        BeneficiaryPaymentFrequency = etNot.BeneficiaryPaymentFrequency,
                        UnemploymentInsurance = etNot.UnemploymentInsurance,
                        InsuranceIncome = etNot.InsuranceIncome,
                        InsurancePaymentFrequency = etNot.InsurancePaymentFrequency
                    };
                }

                break;
            case EmpType.Retired:
                var etRetired = employmentInformationDto.EmploymentTypeRetired;
                if (etRetired != null)
                {
                    input.EmploymentTypeRetired = new EmploymentTypeRetired
                    {
                        OtherIncome = etRetired.OtherIncome,
                        OtherIncomePayment = etRetired.OtherIncomePayment,
                        OtherIncomePaymentFrequency = etRetired.OtherIncomePaymentFrequency,
                        PensionIncome = etRetired.PensionIncome,
                        PensionIncomePayment = etRetired.PensionIncomePayment,
                        PensionPaymentFrequency = etRetired.PensionPaymentFrequency
                    };
                }

                break;
        }

        var result = await _repository.InsertAsync(input);

        if (employmentInformationDto.EmploymentStatus == EmpType.Employee)
        {
            var etEmployee = employmentInformationDto.EmploymentTypeEmployee;
            var incomeInformation = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);
            if (incomeInformation == null)
            {
                incomeInformation = new IncomeInformation()
                {
                    UserId = (long)AbpSession.UserId,
                    EmployerName = etEmployee.EmployerName ?? string.Empty,
                    EmployerAddress = etEmployee.EmployerAddress ?? string.Empty,
                    EmploymentStatus = EmploymentStatus.Employee,
                };

                await _incomeInformationRepository.InsertAsync(incomeInformation);
            }
            else
            {
                incomeInformation.EmployerName = etEmployee.EmployerName ?? string.Empty;
                incomeInformation.EmployerAddress = etEmployee.EmployerAddress ?? string.Empty;
                incomeInformation.EmploymentStatus = EmploymentStatus.Employee;
                await _incomeInformationRepository.UpdateAsync(incomeInformation);
            }
        }

        if (employmentInformationDto.EmploymentStatus == EmpType.SelfEmployed)
        {
            var etSelf = employmentInformationDto.EmploymentTypeSelfEmployee;
            var incomeInformation = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);
            if (incomeInformation == null)
            {
                incomeInformation = new IncomeInformation()
                {
                    UserId = (long)AbpSession.UserId,
                    CompanyName = etSelf.CompanyName ?? string.Empty,
                    EmploymentStatus = EmploymentStatus.SelfEmployee,

                };
                await _incomeInformationRepository.InsertAsync(incomeInformation);
            }
            else
            {
                incomeInformation.CompanyName = etSelf.CompanyName ?? string.Empty;
                incomeInformation.EmploymentStatus = EmploymentStatus.SelfEmployee;
                await _incomeInformationRepository.UpdateAsync(incomeInformation);
            }
        }

        if (employmentInformationDto.EmploymentStatus == EmpType.NotEmployed)
        {
            var incomeInformation = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);
            if (incomeInformation == null)
            {
                incomeInformation = new IncomeInformation()
                {
                    UserId = (long)AbpSession.UserId,
                    EmploymentStatus = EmploymentStatus.NotEmployed,

                };
                await _incomeInformationRepository.InsertAsync(incomeInformation);
            }
            else
            {
                incomeInformation.EmploymentStatus = EmploymentStatus.NotEmployed;
                await _incomeInformationRepository.UpdateAsync(incomeInformation);
            }
        }

        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<EmploymentInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _repository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model != null)
                {
                    var EmplTypeEmployeeId = model.EmploymentTypeEmployeeId;
                    var EmplTypeSelfEmplId = model.EmploymentTypeSelfEmployedId;
                    var EmplTypeRetiredId = model.EmploymentTypeRetiredId;
                    var EmplTypeNotEmplId = model.EmploymentTypeNotEmployedId;

                    if (EmplTypeEmployeeId != null)
                    { 
                        var EmplModel = await _typeEmployeeRepository.GetAsync((long) EmplTypeEmployeeId);
                        _typeEmployeeRepository.Delete(EmplModel);
                    }

                    if (EmplTypeSelfEmplId != null)
                    {
                        var EmplModel = await _typeSelfEmployeeRepository.GetAsync((long)EmplTypeSelfEmplId);
                        _typeSelfEmployeeRepository.Delete(EmplModel);
                    }

                    if (EmplTypeRetiredId != null)
                    {
                        var EmplModel = await _typeRetiredRepository.GetAsync((long)EmplTypeRetiredId);
                        _typeRetiredRepository.Delete(EmplModel);
                    }

                    if (EmplTypeNotEmplId != null)
                    {
                        var EmplModel = await _typeNotEmployedRepository.GetAsync((long)EmplTypeNotEmplId);
                        _typeNotEmployedRepository.Delete(EmplModel);
                    }

                    await _repository.DeleteAsync(model);
                    await CurrentUnitOfWork.SaveChangesAsync();
                    return true;
                }
                return false;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    #endregion

    // #region Type :: Employee
    //
    // private async Task<EmploymentTypeEmployeeDto> GetTypeEmployeeById(long id)
    // {
    //     return ObjectMapper.Map<EmploymentTypeEmployeeDto>(await _typeEmployeeRepository.GetAsync(id));
    // }
    //
    // private async Task<EmploymentTypeEmployeeDto> CreateTypeEmployee(EmploymentTypeEmployeeDto param)
    // {
    //     var input = new EmploymentTypeEmployee()
    //     {
    //         EmployerAddress = param.EmployerAddress,
    //         EmployerName = param.EmployerName,
    //         JobTitle = param.JobTitle,
    //         PaymentFrequency = param.PaymentFrequency
    //     };
    //     var result = await _typeEmployeeRepository.InsertAsync(input);
    //     await CurrentUnitOfWork.SaveChangesAsync();
    //     return ObjectMapper.Map<EmploymentTypeEmployeeDto>(result);
    // }
    //
    // private async Task<EmploymentTypeEmployeeDto> UpdateTypeEmployee(EmploymentTypeEmployeeDto param)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // private async Task<EmploymentTypeEmployeeDto> DeleteTypeEmployee(
    //     EmploymentTypeEmployeeDto employmentTypeEmployeeDto)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // #endregion
    //
    // #region Type :: SelfEmployee
    //
    // private async Task<EmploymentTypeSelfEmployeeDto> GetTypeSelfEmployeeById(long id)
    // {
    //     return ObjectMapper.Map<EmploymentTypeSelfEmployeeDto>(await _typeSelfEmployeeRepository.GetAsync(id));
    // }
    //
    // private async Task<EmploymentTypeSelfEmployeeDto> CreateTypeSelfEmployee(EmploymentTypeSelfEmployeeDto param)
    // {
    //     var input = new EmploymentTypeSelfEmployee()
    //     {
    //         Incorporation = param.Incorporation,
    //         Partnership = param.Partnership,
    //         CompanyName = param.CompanyName,
    //         MultipleOwners = param.MultipleOwners,
    //         OwnershipPercent = param.OwnershipPercent,
    //         SoleProprietorship = param.SoleProprietorship
    //     };
    //     var result = await _typeSelfEmployeeRepository.InsertAsync(input);
    //     await CurrentUnitOfWork.SaveChangesAsync();
    //     return ObjectMapper.Map<EmploymentTypeSelfEmployeeDto>(result);
    // }
    //
    // private async Task<EmploymentTypeSelfEmployeeDto> UpdateTypeSelfEmployee(EmploymentTypeSelfEmployeeDto param)
    // {
    //     // TODO: Implement this!   
    //     throw new System.NotImplementedException();
    // }
    //
    // private async Task<EmploymentTypeSelfEmployeeDto> DeleteTypeSelfEmployee(EmploymentTypeSelfEmployeeDto param)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // #endregion
    //
    // #region Type :: NotEmployed
    //
    // private async Task<EmploymentTypeNotEmployedDto> GetTypeNotEmployedById(long id)
    // {
    //     return ObjectMapper.Map<EmploymentTypeNotEmployedDto>(await _typeNotEmployedRepository.GetAsync(id));
    // }
    //
    // private async Task<EmploymentTypeNotEmployedDto> CreateTypeNotEmployed(EmploymentTypeNotEmployedDto param)
    // {
    //     var input = new EmploymentTypeNotEmployed()
    //     {
    //         DisabilityIncome = param.DisabilityIncome,
    //         SocialAssistance = param.SocialAssistance,
    //         TrustBeneficiary = param.TrustBeneficiary,
    //         UnemploymentInsurance = param.UnemploymentInsurance,
    //     };
    //     var result = await _typeNotEmployedRepository.InsertAsync(input);
    //     await CurrentUnitOfWork.SaveChangesAsync();
    //     return ObjectMapper.Map<EmploymentTypeNotEmployedDto>(result);
    // }
    //
    // private async Task<EmploymentTypeNotEmployedDto> UpdateTypeNotEmployed(EmploymentTypeNotEmployedDto param)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // private async Task<EmploymentTypeNotEmployedDto> DeleteTypeNotEmployed(EmploymentTypeNotEmployedDto param)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // #endregion
    //
    // #region Type :: Retired
    //
    // private async Task<EmploymentTypeRetiredDto> GetTypeRetiredById(long id)
    // {
    //     return ObjectMapper.Map<EmploymentTypeRetiredDto>(await _typeRetiredRepository.GetAsync(id));
    // }
    //
    // private async Task<EmploymentTypeRetiredDto> CreateTypeRetired(EmploymentTypeRetiredDto param)
    // {
    //     var input = new EmploymentTypeRetired()
    //     {
    //         OtherIncome = param.OtherIncome, PensionIncome = param.PensionIncome
    //     };
    //     var result = await _typeRetiredRepository.InsertAsync(input);
    //     await CurrentUnitOfWork.SaveChangesAsync();
    //     return ObjectMapper.Map<EmploymentTypeRetiredDto>(result);
    // }
    //
    // private async Task<EmploymentTypeRetiredDto> UpdateTypeRetired(EmploymentTypeRetiredDto employmentTypeRetiredDto)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // private async Task<EmploymentTypeRetiredDto> DeleteTypeRetired(EmploymentTypeRetiredDto employmentTypeRetiredDto)
    // {
    //     // TODO: Implement this!
    //     throw new System.NotImplementedException();
    // }
    //
    // #endregion
}
