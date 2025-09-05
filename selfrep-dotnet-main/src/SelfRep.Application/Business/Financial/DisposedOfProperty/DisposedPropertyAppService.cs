using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Financial.DisposedOfProperty.Dto;
using SelfRep.Models.Financial.DisposedOfProperty;

namespace SelfRep.Business.Financial.DisposedOfProperty;

public class DisposedPropertyAppService : SelfRepAppServiceBase, IDisposedPropertyAppService
{
    private readonly IRepository<DisposedProperty, long> _disposedPropertiesRepository;
    private readonly IRepository<DisposedPropertyDetails, long> _disposedPropertiesDetailsRepository;

    public DisposedPropertyAppService(IRepository<DisposedProperty, long> disposedPropertiesRepository,
        IRepository<DisposedPropertyDetails, long> disposedPropertiesDetailsRepository)
    {
        _disposedPropertiesRepository = disposedPropertiesRepository;
        _disposedPropertiesDetailsRepository = disposedPropertiesDetailsRepository;
    }

    public async Task<DisposedPropertyDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue) return null;

        return await GetByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<DisposedPropertyDto> CreateAsync(DisposedPropertyAddModel input)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var collection = new List<DisposedPropertyDetails>();
        foreach (var item in input.Properties)
        {
            collection.Add(new DisposedPropertyDetails
            {
                Category = item.Category, Details = item.Details, Value = item.Value
            });
        }

        var newEntity = new DisposedProperty { UserId = AbpSession.UserId.Value, DisposedProperties = collection };
        var result = await _disposedPropertiesRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<DisposedPropertyDto>(result);
    }
    
    public async Task<DisposedPropertyDto> UpdateAsync(DisposedPropertyDto input)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var newEntity = _disposedPropertiesRepository.GetAllIncluding(x => x.DisposedProperties).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.DisposedProperties.Count > 0)
        {
            var deleteTasks = newEntity.DisposedProperties.Select(item => _disposedPropertiesDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<DisposedPropertyDetails>();
        foreach (var item in input.DisposedProperties)
        {
            var newcollection = new DisposedPropertyDetails
            {
                Category = item.Category,
                Details = item.Details,
                Value = item.Value
            };
            newcollection = await _disposedPropertiesDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.DisposedProperties = collection;
        var result = await _disposedPropertiesRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<DisposedPropertyDto>(result);
    }

    public async Task<DisposedPropertyDto> GetByUserIdAsync(long userId)
    {
        var result = await _disposedPropertiesRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<DisposedPropertyDto>(await FillData(result));
    }

    private async Task<DisposedProperty> FillData(DisposedProperty input)
    {
        if (input == null)
        {
            return null;
        }

        var collection =
            await _disposedPropertiesDetailsRepository.GetAllListAsync(e => e.DisposedProperty.Id == input.Id);
        input.DisposedProperties = collection;
        return input;
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _disposedPropertiesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _disposedPropertiesRepository.DeleteAsync(model);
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
