using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Authorization;
using SelfRep.Business.Financial.ExcludedProperties.Dto;
using SelfRep.Models.Financial.ExcludedProperties;

namespace SelfRep.Business.Financial.ExcludedProperties;

public class ExcludedPropertiesAppService : SelfRepAppServiceBase, IExcludedPropertiesAppService
{
    private readonly IRepository<ExcludedProperty, long> _excludedPropertiesRepository;
    private readonly IRepository<ExcludedPropertyDetails, long> _excludedPropertiesDetailsRepository;

    public ExcludedPropertiesAppService(IRepository<ExcludedProperty, long> excludedPropertiesRepository,
        IRepository<ExcludedPropertyDetails, long> excludedPropertiesDetailsRepository)
    {
        _excludedPropertiesRepository = excludedPropertiesRepository;
        _excludedPropertiesDetailsRepository = excludedPropertiesDetailsRepository;
    }

    public async Task<ExcludedPropertyDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue) return null;

        return await GetByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<ExcludedPropertyDto> CreateAsync(ExcludedPropertyAddModel input)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var collection = new List<ExcludedPropertyDetails>();
        foreach (var item in input.Properties)
        {
            collection.Add(new ExcludedPropertyDetails
            {
                Category = item.Category, Details = item.Details, ValueOnValuationDate = item.ValueOnValuationDate
            });
        }

        var newEntity = new ExcludedProperty { UserId = AbpSession.UserId.Value, Properties = collection };
        var result = await _excludedPropertiesRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<ExcludedPropertyDto>(result);
    }
    
    public async Task<ExcludedPropertyDto> UpdateAsync(ExcludedPropertyAddModel input)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var newEntity = _excludedPropertiesRepository.GetAllIncluding(x => x.Properties).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.Properties.Count > 0)
        {
            var deleteTasks = newEntity.Properties.Select(item => _excludedPropertiesDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<ExcludedPropertyDetails>();
        foreach (var item in input.Properties)
        {
            var newcollection = new ExcludedPropertyDetails
            {
                Category = item.Category,
                Details = item.Details,
                ValueOnValuationDate = item.ValueOnValuationDate
            };
            newcollection = await _excludedPropertiesDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.Properties = collection;
        var result = await _excludedPropertiesRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<ExcludedPropertyDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<ExcludedPropertyDto> GetByUserIdAsync(long userId)
    {
        var result = await _excludedPropertiesRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<ExcludedPropertyDto>(await FillData(result));
    }

    private async Task<ExcludedProperty> FillData(ExcludedProperty input)
    {
        if (input == null)
        {
            return null;
        }

        var collection =
            await _excludedPropertiesDetailsRepository.GetAllListAsync(e => e.ExcludedProperty.Id == input.Id);
        input.Properties = collection;
        return input;
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _excludedPropertiesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _excludedPropertiesRepository.DeleteAsync(model);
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
