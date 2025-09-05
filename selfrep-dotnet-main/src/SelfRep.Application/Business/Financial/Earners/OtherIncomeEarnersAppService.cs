using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Financial.Earners.Dto;
using SelfRep.Models.Financial.Earners;

namespace SelfRep.Business.Financial.Earners;

public class OtherIncomeEarnersAppService : SelfRepAppServiceBase, IOtherIncomeEarnersAppService
{
    private readonly IRepository<OtherIncomeEarners, long> _repository;

    public OtherIncomeEarnersAppService(IRepository<OtherIncomeEarners, long> repository)
    {
        _repository = repository;
    }

    public async Task<OtherIncomeEarnersDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetByUserId(AbpSession.UserId.Value);
    }

    public async Task<OtherIncomeEarnersDto> CreateAsync(OtherIncomeEarnersAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = new OtherIncomeEarners
        {
            AdultList = input.AdultList,
            ChildList = input.ChildList,
            ContributionAmount = input.ContributionAmount,
            PartnerEarnings = input.PartnerEarnings,
            ContributionPaymentFrequency = input.ContributionPaymentFrequency,
            PartnerPaymentFrequency = input.PartnerPaymentFrequency,
            PartnerWorksAt = input.PartnerWorksAt,
            AnyOtherIncomeEarners = input.AnyOtherIncomeEarners,
            DoYouLiveAlone = input.DoYouLiveAlone,
            PartnerHasNoIncome = input.PartnerHasNoIncome,
            UserId = AbpSession.UserId.Value
        };

        var result = await _repository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<OtherIncomeEarnersDto>(result);
    }
    
    public async Task<OtherIncomeEarnersDto> UpdateAsync(OtherIncomeEarnersAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = await _repository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId.Value);

        if (newEntity == null) { 
            return null;            
        }

        newEntity.AdultList = input.AdultList;
        newEntity.ChildList = input.ChildList;
        newEntity.ContributionAmount = input.ContributionAmount;
        newEntity.PartnerEarnings = input.PartnerEarnings;
        newEntity.ContributionPaymentFrequency = input.ContributionPaymentFrequency;
        newEntity.PartnerPaymentFrequency = input.PartnerPaymentFrequency;
        newEntity.PartnerWorksAt = input.PartnerWorksAt;
        newEntity.AnyOtherIncomeEarners = input.AnyOtherIncomeEarners;
        newEntity.DoYouLiveAlone = input.DoYouLiveAlone;
        newEntity.PartnerHasNoIncome = input.PartnerHasNoIncome;
        newEntity.UserId = AbpSession.UserId.Value;
       
        var result = await _repository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<OtherIncomeEarnersDto>(result);
    }

    public async Task<OtherIncomeEarnersDto> GetByUserId(long userId)
    {
        var result = await _repository.FirstOrDefaultAsync(o => o.UserId == userId);
        return ObjectMapper.Map<OtherIncomeEarnersDto>(result);
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _repository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _repository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }
}
