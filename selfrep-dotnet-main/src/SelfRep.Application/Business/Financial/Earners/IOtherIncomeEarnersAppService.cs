using System.Threading.Tasks;
using SelfRep.Business.Financial.Earners.Dto;

namespace SelfRep.Business.Financial.Earners;

public interface IOtherIncomeEarnersAppService
{
    public Task<OtherIncomeEarnersDto> GetAsync();
    public Task<OtherIncomeEarnersDto> CreateAsync(OtherIncomeEarnersAddModel input);
    public Task<OtherIncomeEarnersDto> GetByUserId(long userId);
    public Task<bool> DeleteByUserId(long userId);
}
