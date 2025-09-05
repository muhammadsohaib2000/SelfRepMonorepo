using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Abp.Runtime.Session;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class ExSpouseInformationAppService : SelfRepAppServiceBase, IExSpouseInformationAppService
{
    private readonly IRepository<ExSpouseInformation, long> _repository;
    private readonly IAbpSession _abpSession;

    public ExSpouseInformationAppService(IRepository<ExSpouseInformation, long> repository, IAbpSession abpSession)
    {
        _repository = repository;
        _abpSession = abpSession;
    }

    [UnitOfWork]
    public async Task<ICollection<ExSpouseInformationDto>> GetAll()
    {
        var currentUser = await GetCurrentUserAsync();
        if (currentUser == null)
        {
            return null;
        }

        var result = await GetByUserIdAsync(currentUser.Id);
        return ObjectMapper.Map<List<ExSpouseInformationDto>>(result);
    }

    [UnitOfWork]
    public async Task<ICollection<ExSpouseInformationDto>> GetByUserIdAsync(long userId)
    {
        var result = await _repository.GetAllListAsync(es => es.UserId == userId);        
        return ObjectMapper.Map<List<ExSpouseInformationDto>>(result);
    }

    [UnitOfWork]
    public async Task<ExSpouseInformationDto> GetByIdAsync(long id)
    {
        var result = await _repository.GetAsync(id);
        return ObjectMapper.Map<ExSpouseInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<ICollection<ExSpouseInformationDto>> CreateAsync(ICollection<ExSpouseInformationDto> exList)
    {
        var result = new List<ExSpouseInformationDto>();
        foreach (var spouseInformation in exList)
        {
            // Transform input into Entity type
            var input = new ExSpouseInformation()
            {
                Married = spouseInformation.Married,
                BirthName = spouseInformation.BirthName,
                HaveChild = spouseInformation.HaveChild,
                PriorName = spouseInformation.PriorName,
                SeparationDate = spouseInformation.SeparationDate,
                UserId = spouseInformation.UserId,
                DateOfMarriage = spouseInformation.DateOfMarriage,
                StartedLivingTogether = spouseInformation.StartedLivingTogether,
                MarriageCityOrTown = spouseInformation.MarriageCityOrTown,
                Address = spouseInformation.Address,
                NeverLivedTogether = spouseInformation.NeverLivedTogether,
                StillLivingTogether = spouseInformation.StillLivingTogether
            };

            // Insert information into db and save changes
            var query = await _repository.InsertAsync(input);
            await CurrentUnitOfWork.SaveChangesAsync();
            
            result.Add(ObjectMapper.Map<ExSpouseInformationDto>(query));
        }

        // Return the corresponding dto
        return result;
    }

    [UnitOfWork]
    public async Task<ICollection<ExSpouseInformationDto>> UpdateAsync(ICollection<ExSpouseInformationDto> exList)
    {
        await _repository.DeleteAsync(x => x.UserId == _abpSession.UserId);
        await CurrentUnitOfWork.SaveChangesAsync();

        var result = new List<ExSpouseInformationDto>();
        foreach (var spouseInformation in exList)
        {
            // Transform input into Entity type
            var input = new ExSpouseInformation()
            {
                Married = spouseInformation.Married,
                BirthName = spouseInformation.BirthName,
                HaveChild = spouseInformation.HaveChild,
                PriorName = spouseInformation.PriorName,
                SeparationDate = spouseInformation.SeparationDate,
                UserId = spouseInformation.UserId,
                DateOfMarriage = spouseInformation.DateOfMarriage,
                StartedLivingTogether = spouseInformation.StartedLivingTogether,
                MarriageCityOrTown = spouseInformation.MarriageCityOrTown,
                Address = spouseInformation.Address,
                NeverLivedTogether = spouseInformation.NeverLivedTogether,
                StillLivingTogether = spouseInformation.StillLivingTogether
            };

            // Insert information into db and save changes
            var query = await _repository.InsertAsync(input);
            await CurrentUnitOfWork.SaveChangesAsync();

            result.Add(ObjectMapper.Map<ExSpouseInformationDto>(query));
        }

        // Return the corresponding dto
        return result;
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        try
        {
            var model = await _repository.FirstOrDefaultAsync(x => x.UserId == userId);
            if (model != null)
            {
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
