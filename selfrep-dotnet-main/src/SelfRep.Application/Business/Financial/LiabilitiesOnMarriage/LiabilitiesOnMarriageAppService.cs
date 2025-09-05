using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Authorization;
using SelfRep.Business.Financial.LiabilitiesOnMarriage.Dto;
using SelfRep.Business.Financial.LiabilitiesOnMarriageDate.Dto;
using SelfRep.Models.Financial.LiabilitiesOnMarriage;

namespace SelfRep.Business.Financial.LiabilitiesOnMarriage;

public class LiabilitiesOnMarriageAppService : SelfRepAppServiceBase, ILiabilitiesOnMarriageAppService
{
    private readonly IRepository<LiabilityOnMarriage, long> _liabilityRepository;
    private readonly IRepository<LiabilityOnMarriageDetails, long> _liabilityDetailsRepository;

    public LiabilitiesOnMarriageAppService(IRepository<LiabilityOnMarriage, long> liabilityRepository,
        IRepository<LiabilityOnMarriageDetails, long> liabilityDetailsRepository)
    {
        _liabilityRepository = liabilityRepository;
        _liabilityDetailsRepository = liabilityDetailsRepository;
    }

    public async Task<LiabilityOnMarriageDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<LiabilityOnMarriageDto> CreateAsync(LiabilityOnMarriageAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<LiabilityOnMarriageDetails>();
        foreach (var item in input.Liabilities)
        {
            collection.Add(new LiabilityOnMarriageDetails
            {
                CategoryAndDetails = item.CategoryAndDetails,
                AssetsValueOnMarriageDate = item.AssetsValueOnMarriageDate,
                LiabilitiesValueOnMarriageDate = item.LiabilitiesValueOnMarriageDate
            });
        }

        var newEntity = new LiabilityOnMarriage { UserId = AbpSession.UserId.Value, Liabilities = collection };
        var result = await _liabilityRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<LiabilityOnMarriageDto>(result);
    }
    
    public async Task<LiabilityOnMarriageDto> UpdateAsync(LiabilityOnMarriageAddModel input)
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

        var collection = new List<LiabilityOnMarriageDetails>();
        foreach (var item in input.Liabilities)
        {
            var newcollection = new LiabilityOnMarriageDetails
            {
                CategoryAndDetails = item.CategoryAndDetails,
                AssetsValueOnMarriageDate = item.AssetsValueOnMarriageDate,
                LiabilitiesValueOnMarriageDate = item.LiabilitiesValueOnMarriageDate
            };
            newcollection = await _liabilityDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.Liabilities = collection;
        var result = await _liabilityRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<LiabilityOnMarriageDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<LiabilityOnMarriageDto> GetByUserIdAsync(long userId)
    {
       var result = await _liabilityRepository.FirstOrDefaultAsync(e => e.UserId == userId);
       return ObjectMapper.Map<LiabilityOnMarriageDto>(await FillData(result));        
    }

    private async Task<LiabilityOnMarriage> FillData(LiabilityOnMarriage input)
    {
        if (input == null)
        {
            return null;
        }

        var collection = await _liabilityDetailsRepository.GetAllListAsync(e => e.LiabilityOnMarriage.Id == input.Id);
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
