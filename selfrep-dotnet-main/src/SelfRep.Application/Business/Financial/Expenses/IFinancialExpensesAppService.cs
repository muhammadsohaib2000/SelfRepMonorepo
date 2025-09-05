using System.Collections.Generic;
using System.Threading.Tasks;
using SelfRep.Business.Financial.Expenses.Dto;

namespace SelfRep.Business.Financial.Expenses;

public interface IFinancialExpensesAppService
{
    #region Child Care

    public Task<List<ChildCareDto>> GetChildCareAsync();
    public Task<bool> CreateChildCareAsync(List<ChildCareAddModel> input);
    public Task<List<ChildCareDto>> GetChildCareByUserId(long userId);
    public Task<bool> DeleteChildCareByUserId(long userId);
    
    #endregion

    #region Health expenses

    public Task<List<HealthDto>> GetHealthExpensesAsync();
    public Task<bool> CreateHealthExpensesAsync(List<HealthAddModel> input);
    public Task<List<HealthDto>> GetHealthExpensesByUserId(long userId);
    public Task<bool> DeleteHealthByUserId(long userId);

    #endregion

    #region Household expenses

    public Task<List<HouseholdDto>> GetHouseholdExpensesAsync();
    public Task<bool> CreateHouseholdExpensesAsync(List<HouseholdAddModel> input);
    public Task<List<HouseholdDto>> GetHouseholdExpensesByUserId(long userId);
    public Task<bool> DeleteHouseholdByUserId(long userId);

    #endregion

    #region Housing 

    public Task<List<HousingDto>> GetHousingExpensesAsync();
    public Task<bool> CreateHousingExpensesAsync(List<HousingAddModel> input);
    public Task<List<HousingDto>> GetHousingExpensesByUserId(long userId);
    public Task<bool> DeleteHousingByUserId(long userId);

    #endregion

    #region Monthly Deductions

    public Task<List<MonthlyDeductionsDto>> GetMonthlyDeductionsAsync();
    public Task<bool> CreateMonthlyDeductionsAsync(List<MonthlyDeductionsAddDto> input);
    public Task<List<MonthlyDeductionsDto>> GetMonthlyDeductionsByUserId(long userId);
    public Task<bool> DeleteMonthlyByUserId(long userId);

    #endregion

    #region OtherExpenses

    public Task<List<OtherExpensesDto>> GetOtherExpensesAsync();
    public Task<bool> CreateOtherExpensesAsync(List<OtherExpensesAddModel> input);
    public Task<List<OtherExpensesDto>> GetOtherExpensesByUserId(long userId);
    public Task<bool> DeleteOtherExpensesByUserId(long userId);

    #endregion

    #region Personal expenses

    public Task<List<PersonalExpensesDto>> GetPersonalExpensesAsync();
    public Task<bool> CreatePersonalExpensesAsync(List<PersonalExpensesAddModel> input);
    public Task<List<PersonalExpensesDto>> GetPersonalExpensesByUserId(long userId);
    public Task<bool> DeletePersonalExpensesByUserId(long userId);

    #endregion

    #region Transportation

    public Task<List<TransportationDto>> GetTransportationExpensesAsync();
    public Task<bool> CreateTransportationExpensesAsync(List<TransportationAddModel> input);
    public Task<List<TransportationDto>> GetTransportationExpensesByUserId(long userId);
    public Task<bool> DeleteTransportationByUserId(long userId);

    #endregion

    #region Utilities

    public Task<List<UtilitiesDto>> GetUtilitiesExpensesAsync();
    public Task<bool> CreateUtilitiesExpensesAsync(List<UtilitiesAddModel> input);
    public Task<List<UtilitiesDto>> GetUtilitiesExpensesByUserId(long userId);
    public Task<bool> DeleteUtilitiesByUserId(long userId);

    #endregion
}
