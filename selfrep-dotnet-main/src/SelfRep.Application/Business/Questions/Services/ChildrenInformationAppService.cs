using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Abp.Runtime.Session;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.ChildSupport;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class ChildrenInformationAppService : SelfRepAppServiceBase, IChildrenInformationAppService
{
    private readonly IRepository<ChildrenInformation, long> _repository;
    private readonly IAbpSession _abpSession;
    private readonly IRepository<ChildResponsibleDetails, long> _childResponsibleDetailsRepository;


    public ChildrenInformationAppService(IRepository<ChildrenInformation, long> repository, IAbpSession abpSession, IRepository<ChildResponsibleDetails, long> childResponsibleDetailsRepository)
    {
        _repository = repository;
        _abpSession = abpSession;
        _childResponsibleDetailsRepository = childResponsibleDetailsRepository;
    }

    [UnitOfWork]
    public async Task<ICollection<ChildrenInformationDto>> GetAll()
    {
        var currentUser = await GetCurrentUserAsync();
        if (currentUser == null)
        {
            return null;
        }

        var result = await GetByUserIdAsync(currentUser.Id);

       /* if (result.Count() == 0)
        {
            result = new List<ChildrenInformationDto>() { new ChildrenInformationDto() { } };
        }*/

        return ObjectMapper.Map<List<ChildrenInformationDto>>(result);
    }

    [UnitOfWork]
    public async Task<ICollection<ChildrenInformationDto>> GetByUserIdAsync(long userId)
    {
        var result = await _repository.GetAllListAsync(es => es.UserId == userId);       
        return ObjectMapper.Map<List<ChildrenInformationDto>>(result);
    }

    [UnitOfWork]
    public async Task<ChildrenInformationDto> GetByIdAsync(long id)
    {
        var result = await _repository.GetAsync(id);
        return ObjectMapper.Map<ChildrenInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<ICollection<ChildrenInformationDto>> CreateAsync(ICollection<ChildrenInformationDto> childrenList)
    {
        var result = new List<ChildrenInformationDto>();
        // Transform input into Entity type
        foreach (var c in childrenList)
        {
            var input = new ChildrenInformation
            {
                Age = c.Age,
                DateOfBirth = c.DateOfBirth,
                FullName = c.FirstName + " " + c.MiddleName + " " + c.LastName,
                FirstName= c.FirstName,
                MiddleName= c.MiddleName,
                LastName= c.LastName,
                Grade = c.Grade,
                LiveWithParent = c.LiveWithParent,
                Residence = c.Residence,
                School = c.School,
                UserId = c.UserId,
                IsEmployed = c.IsEmployed,
                Income = c.Income
            };
            var query = await _repository.InsertAsync(input);
            await CurrentUnitOfWork.SaveChangesAsync();
            result.Add(ObjectMapper.Map<ChildrenInformationDto>(query));
        }
        
        // Return the corresponding dto
        return result;
    }

    [UnitOfWork]
    public async Task<ICollection<ChildrenInformationDto>> UpdateAsync(ICollection<ChildrenInformationDto> childrenList)
    {
        var previous = await _repository.GetAllListAsync(x => x.UserId == AbpSession.UserId);

        var childrenDict = childrenList.ToDictionary(x => x.Id);

        var toUpdate = new List<ChildrenInformation>();
        var toDelete = new List<long>();
        var toAdd = new List<ChildrenInformation>();


        foreach (var prevItem in previous)
        {
            if (childrenDict.TryGetValue(prevItem.Id, out var childItem))
            {
                prevItem.Age = childItem.Age;
                prevItem.DateOfBirth = childItem.DateOfBirth;
                prevItem.FullName = childItem.FirstName + " " + childItem.MiddleName + " " + childItem.LastName;
                prevItem.FirstName = childItem.FirstName;
                prevItem.MiddleName = childItem.MiddleName;
                prevItem.LastName = childItem.LastName;
                prevItem.Grade = childItem.Grade;
                prevItem.LiveWithParent = childItem.LiveWithParent;
                prevItem.Residence = childItem.Residence;
                prevItem.School = childItem.School;
                prevItem.UserId = childItem.UserId;
                prevItem.IsEmployed = childItem.IsEmployed;
                prevItem.Income = childItem.Income;
                toUpdate.Add(prevItem);
            }
            else
            {
                toDelete.Add(prevItem.Id);
            }
        }

        foreach (var childItem in childrenList)
        {
            if (!previous.Any(x => x.Id == childItem.Id))
            {
                var newChildItem = new ChildrenInformation
                {
                    Age = childItem.Age,
                    DateOfBirth = childItem.DateOfBirth,
                    FullName = childItem.FirstName + " " + childItem.MiddleName + " " + childItem.LastName,
                    FirstName = childItem.FirstName,
                    MiddleName = childItem.MiddleName,
                    LastName = childItem.LastName,
                    Grade = childItem.Grade,
                    LiveWithParent = childItem.LiveWithParent,
                    Residence = childItem.Residence,
                    School = childItem.School,
                    UserId = childItem.UserId,
                    IsEmployed = childItem.IsEmployed,
                    Income = childItem.Income
                };
                toAdd.Add(newChildItem);
            }
        }

        foreach (var item in toDelete)
        {
            await _childResponsibleDetailsRepository.DeleteAsync(x => x.ChildrenId == item);
            await _repository.DeleteAsync(item);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        
        var result = new List<ChildrenInformationDto>();

        foreach (var item in toUpdate)
        {
            var element = await _repository.UpdateAsync(item);
            await CurrentUnitOfWork.SaveChangesAsync();
            result.Add(ObjectMapper.Map<ChildrenInformationDto>(element));
        }

        foreach (var item in toAdd)
        {
            var element = await _repository.InsertAsync(item);
            await CurrentUnitOfWork.SaveChangesAsync();
            result.Add(ObjectMapper.Map<ChildrenInformationDto>(element));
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
