using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Financial.Expenses.Dto;
using SelfRep.Models.Financial.Expenses;

namespace SelfRep.Business.Financial.Expenses;

public class FinancialExpensesAppService : SelfRepAppServiceBase, IFinancialExpensesAppService
{
    #region Repository declaration and constructor

    private readonly IRepository<MonthlyDeductions, long> _monthlyDeductionsRepository;
    private readonly IRepository<ChildCare, long> _childCareRepository;
    private readonly IRepository<Health, long> _healthRepository;
    private readonly IRepository<Household, long> _householdRepository;
    private readonly IRepository<Housing, long> _housingRepository;
    private readonly IRepository<OtherExpenses, long> _otherExpensesRepository;
    private readonly IRepository<PersonalExpenses, long> _personalExpensesRepository;
    private readonly IRepository<Transportation, long> _transportationRepository;
    private readonly IRepository<Utilities, long> _utilitiesRepository;

    public FinancialExpensesAppService(
        IRepository<MonthlyDeductions, long> monthlyDeductionsRepository,
        IRepository<ChildCare, long> childCareRepository,
        IRepository<Health, long> healthRepository,
        IRepository<Household, long> householdRepository,
        IRepository<Housing, long> housingRepository,
        IRepository<OtherExpenses, long> otherExpensesRepository,
        IRepository<PersonalExpenses, long> personalExpensesRepository,
        IRepository<Transportation, long> transportationRepository,
        IRepository<Utilities, long> utilitiesRepository)
    {
        _monthlyDeductionsRepository = monthlyDeductionsRepository;
        _childCareRepository = childCareRepository;
        _healthRepository = healthRepository;
        _householdRepository = householdRepository;
        _housingRepository = housingRepository;
        _otherExpensesRepository = otherExpensesRepository;
        _personalExpensesRepository = personalExpensesRepository;
        _transportationRepository = transportationRepository;
        _utilitiesRepository = utilitiesRepository;
    }

    #endregion

    #region Child Care

    [UnitOfWork]
    public async Task<List<ChildCareDto>> GetChildCareAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetChildCareByUserId(AbpSession.UserId.Value);
    }

    [UnitOfWork]
    public async Task<bool> CreateChildCareAsync(List<ChildCareAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new ChildCare
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _childCareRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;
    }
    
    [UnitOfWork]
    public async Task<bool> UpdateChildCareAsync(List<ChildCareAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        var elements = await _childCareRepository.GetAllListAsync(x => x.UserId == AbpSession.UserId.Value);

        if (elements.Count > 0)
        {
            var deleteTasks = elements.Select(item => _childCareRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        foreach (var item in input)
        {
            var newEntity = new ChildCare
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _childCareRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;
    }

    [UnitOfWork]
    public async Task<List<ChildCareDto>> GetChildCareByUserId(long userId)
    {
        var result = await _childCareRepository.GetAllListAsync(x => x.UserId == userId);
        return ObjectMapper.Map<List<ChildCareDto>>(result);
    }

    #endregion

    #region Health expenses

    [UnitOfWork]
    public async Task<List<HealthDto>> GetHealthExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetHealthExpensesByUserId(AbpSession.UserId.Value);
    }

    [UnitOfWork]
    public async Task<bool> CreateHealthExpensesAsync(List<HealthAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new Health
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _healthRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;              
    }
    
    [UnitOfWork]
    public async Task<bool> UpdateHealthExpensesAsync(List<HealthAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }
        await _healthRepository.DeleteAsync(x => x.UserId == AbpSession.UserId.Value);
        foreach (var item in input)
        {
            var newEntity = new Health
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _healthRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;              
    }

    [UnitOfWork]
    public async Task<List<HealthDto>> GetHealthExpensesByUserId(long userId)
    {
        var result = await _healthRepository.GetAllListAsync(x => x.UserId == userId);
        return ObjectMapper.Map<List<HealthDto>>(result);
    }

    #endregion

    #region Household expenses

    [UnitOfWork]
    public async Task<List<HouseholdDto>> GetHouseholdExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetHouseholdExpensesByUserId(AbpSession.UserId.Value);
    }

    [UnitOfWork]
    public async Task<bool> CreateHouseholdExpensesAsync(List<HouseholdAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new Household
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _householdRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;
    }

    [UnitOfWork]
    public async Task<bool> UpdateHouseholdExpensesAsync(List<HouseholdAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        await _householdRepository.DeleteAsync(x => x.UserId == AbpSession.UserId.Value);

        foreach (var item in input)
        {
            var newEntity = new Household
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _householdRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;
    }

    [UnitOfWork]
    public async Task<List<HouseholdDto>> GetHouseholdExpensesByUserId(long userId)
    {
        var result = await _householdRepository.GetAllListAsync(h => h.UserId == userId);
        return ObjectMapper.Map<List<HouseholdDto>>(result);
    }

    #endregion

    #region Housing

    [UnitOfWork]
    public async Task<List<HousingDto>> GetHousingExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetHousingExpensesByUserId(AbpSession.UserId.Value);
    }

    [UnitOfWork]
    public async Task<bool> CreateHousingExpensesAsync(List<HousingAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new Housing
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _housingRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;        
    }

    public async Task<bool> UpdateHousingExpensesAsync(List<HousingAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        await _housingRepository.DeleteAsync(x => x.UserId == AbpSession.UserId.Value);

        foreach (var item in input)
        {
            var newEntity = new Housing
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _housingRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;
    }

    [UnitOfWork]
    public async Task<List<HousingDto>> GetHousingExpensesByUserId(long userId)
    {
        var result = await _housingRepository.GetAllListAsync(h => h.UserId == userId);
        return ObjectMapper.Map<List<HousingDto>>(result);
    }

    #endregion

    #region Monthly Deductions

    [UnitOfWork]
    public async Task<List<MonthlyDeductionsDto>> GetMonthlyDeductionsAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetMonthlyDeductionsByUserId(AbpSession.UserId.Value);
    }

    [UnitOfWork]
    public async Task<bool> CreateMonthlyDeductionsAsync(List<MonthlyDeductionsAddDto> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new MonthlyDeductions
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _monthlyDeductionsRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }             

        return true;
    }    
    
    [UnitOfWork]
    public async Task<bool> UpdateMonthlyDeductionsAsync(List<MonthlyDeductionsAddDto> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        await _monthlyDeductionsRepository.DeleteAsync(x => x.UserId == AbpSession.UserId.Value);

        foreach (var item in input)
        {
            var newEntity = new MonthlyDeductions
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _monthlyDeductionsRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }             

        return true;
    }

    [UnitOfWork]
    public async Task<List<MonthlyDeductionsDto>> GetMonthlyDeductionsByUserId(long userId)
    {
        var result = await _monthlyDeductionsRepository.GetAllListAsync(m => m.UserId == userId);
        return ObjectMapper.Map<List<MonthlyDeductionsDto>>(result);
    }

    #endregion

    #region OtherExpenses

    public async Task<List<OtherExpensesDto>> GetOtherExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetOtherExpensesByUserId(AbpSession.UserId.Value);
    }

    public async Task<bool> CreateOtherExpensesAsync(List<OtherExpensesAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new OtherExpenses
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _otherExpensesRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;        
    }    
    
    public async Task<bool> UpdateOtherExpensesAsync(List<OtherExpensesAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }
        await _otherExpensesRepository.DeleteAsync(x => x.UserId ==  AbpSession.UserId.Value);

        foreach (var item in input)
        {
            var newEntity = new OtherExpenses
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _otherExpensesRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;        
    }

    public async Task<List<OtherExpensesDto>> GetOtherExpensesByUserId(long userId)
    {
        var result = await _otherExpensesRepository.GetAllListAsync(o => o.UserId == userId);
        return ObjectMapper.Map<List<OtherExpensesDto>>(result);
    }

    #endregion

    #region Personal expenses

    public async Task<List<PersonalExpensesDto>> GetPersonalExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetPersonalExpensesByUserId(AbpSession.UserId.Value);
    }

    public async Task<bool> CreatePersonalExpensesAsync(List<PersonalExpensesAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new PersonalExpenses
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _personalExpensesRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;       
    }   
    public async Task<bool> UpdatePersonalExpensesAsync(List<PersonalExpensesAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }
        await _personalExpensesRepository.DeleteAsync(x => x.UserId == AbpSession.UserId.Value);

        foreach (var item in input)
        {
            var newEntity = new PersonalExpenses
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _personalExpensesRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;       
    }

    public async Task<List<PersonalExpensesDto>> GetPersonalExpensesByUserId(long userId)
    {
        var result = await _personalExpensesRepository.GetAllListAsync(p => p.UserId == userId);
        return ObjectMapper.Map<List<PersonalExpensesDto>>(result);
    }

    #endregion

    #region Transportation

    public async Task<List<TransportationDto>> GetTransportationExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetTransportationExpensesByUserId(AbpSession.UserId.Value);
    }

    public async Task<bool> CreateTransportationExpensesAsync(List<TransportationAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new Transportation
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _transportationRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;       
    }
    
    public async Task<bool> UpdateTransportationExpensesAsync(List<TransportationAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }
        await _transportationRepository.DeleteAsync(x => x.UserId  == AbpSession.UserId.Value);
        foreach (var item in input)
        {
            var newEntity = new Transportation
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _transportationRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        return true;       
    }

    public async Task<List<TransportationDto>> GetTransportationExpensesByUserId(long userId)
    {
        var result = await _transportationRepository.GetAllListAsync(t => t.UserId == userId);
        return ObjectMapper.Map<List<TransportationDto>>(result);
    }

    #endregion

    #region Utilities

    public async Task<List<UtilitiesDto>> GetUtilitiesExpensesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetUtilitiesExpensesByUserId(AbpSession.UserId.Value);
    }

    public async Task<bool> CreateUtilitiesExpensesAsync(List<UtilitiesAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }

        foreach (var item in input)
        {
            var newEntity = new Utilities
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _utilitiesRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        return true;       
    }
    
    public async Task<bool> UpdateUtilitiesExpensesAsync(List<UtilitiesAddModel> input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return false;
        }
        await _utilitiesRepository.DeleteAsync(x => x.UserId == AbpSession.UserId.Value);
        foreach (var item in input)
        {
            var newEntity = new Utilities
            {
                Expense = item.Expense,
                Value = item.Value,
                UserId = AbpSession.UserId.Value
            };

            var result = await _utilitiesRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        return true;       
    }

    public async Task<List<UtilitiesDto>> GetUtilitiesExpensesByUserId(long userId)
    {
        var result = await _utilitiesRepository.GetAllListAsync(u => u.UserId == userId);
        return ObjectMapper.Map<List<UtilitiesDto>>(result);
    }

    #endregion

    #region Delete Endpoints
    [UnitOfWork]
    public async Task<bool> DeleteChildCareByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _childCareRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _childCareRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }

    }

    [UnitOfWork]
    public async Task<bool> DeleteHealthByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _healthRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _healthRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteHouseholdByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _householdRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _householdRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }

    }

    [UnitOfWork]
    public async Task<bool> DeleteHousingByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _housingRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _housingRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteMonthlyByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _monthlyDeductionsRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _monthlyDeductionsRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteOtherExpensesByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _otherExpensesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _otherExpensesRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeletePersonalExpensesByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _personalExpensesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _personalExpensesRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteTransportationByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _transportationRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _transportationRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteUtilitiesByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _utilitiesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _utilitiesRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }
    #endregion
}
