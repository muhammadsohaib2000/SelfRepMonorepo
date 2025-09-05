using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Financial.Liabilities.Dto;
using SelfRep.Models.Financial.Liabilities;

namespace SelfRep.Business.Financial.Liabilities;

public class LiabilitiesAppService : SelfRepAppServiceBase, ILiabilitiesAppService
{
    private readonly IRepository<Liability, long> _liabilityRepository;
    private readonly IRepository<LiabilityDetails, long> _liabilityDetailsRepository;

    public LiabilitiesAppService(IRepository<Liability, long> liabilityRepository,
        IRepository<LiabilityDetails, long> liabilityDetailsRepository)
    {
        _liabilityRepository = liabilityRepository;
        _liabilityDetailsRepository = liabilityDetailsRepository;
    }

    public async Task<LiabilityDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<LiabilityDto> CreateAsync(LiabilityAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<LiabilityDetails>();
        foreach (var item in input.Liabilities)
        {
            collection.Add(new LiabilityDetails
            {
                Category = item.Category,
                Details = item.Details,
                AmountOwingOnMarriageDate = item.AmountOwingOnMarriageDate,
                AmountOwingOnValuationDate = item.AmountOwingOnValuationDate,
                AmountOwingToday = item.AmountOwingToday
            });
        }

        var newEntity = new Liability { UserId = AbpSession.UserId.Value, Liabilities = collection };
        var result = await _liabilityRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<LiabilityDto>(result);
    }
    
    public async Task<LiabilityDto> UpdateAsync(LiabilityAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _liabilityRepository.GetAllIncluding(x => x.Liabilities).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.Liabilities.Count > 0)
        {
            var deleteTasks = newEntity.Liabilities.Select(item => _liabilityDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        } 

        var collection = new List<LiabilityDetails>();
        foreach (var item in input.Liabilities)
        {
            var newcollection = new LiabilityDetails
            {
                Category = item.Category,
                Details = item.Details,
                AmountOwingOnMarriageDate = item.AmountOwingOnMarriageDate,
                AmountOwingOnValuationDate = item.AmountOwingOnValuationDate,
                AmountOwingToday = item.AmountOwingToday
            };
            newcollection = await _liabilityDetailsRepository.InsertAsync(newcollection);   
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.Liabilities = collection;
        var result = await _liabilityRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<LiabilityDto>(result);
    }

    public async Task<LiabilityDto> GetByUserIdAsync(long userId)
    {
        var result = await _liabilityRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<LiabilityDto>(await FillData(result));
    }

    private async Task<Liability> FillData(Liability input)
    {
        if (input == null)
        {
            return null;
        }

        var collection = await _liabilityDetailsRepository.GetAllListAsync(e => e.Liability.Id == input.Id);
        input.Liabilities = collection;
        return input;
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _liabilityRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _liabilityRepository.DeleteAsync(model);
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
