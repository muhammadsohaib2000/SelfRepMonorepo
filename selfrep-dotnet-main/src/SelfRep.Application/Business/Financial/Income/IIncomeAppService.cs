using System.Threading.Tasks;
using SelfRep.Business.Financial.Income.Dto;

namespace SelfRep.Business.Financial.Income;

public interface IIncomeAppService
{
    public Task<IncomeInformationDto> GetAsync();
    public Task<IncomeInformationDto> CreateAsync(IncomeInformationAddModel input);
    public Task<IncomeInformationDto> GetByUserIdAsync(long userId);
    public Task<bool> DeleteByUserId(long userId);
}
