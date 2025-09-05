using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class GeneralInformationAppService : SelfRepAppServiceBase, IGeneralInformationAppService
{
    private readonly IRepository<GeneralInformation, long> _repository;

    public GeneralInformationAppService(IRepository<GeneralInformation, long> repository)
    {
        _repository = repository;
    }

    [UnitOfWork]
    public async Task<GeneralInformationDto> GetByUserIdAsync(long userId)
    {
        var result = await _repository.FirstOrDefaultAsync(gi => gi.UserId == userId);
        return ObjectMapper.Map<GeneralInformationDto>(result);
    }

    public async Task<GeneralInformationDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return ObjectMapper.Map<GeneralInformationDto>(await GetByUserIdAsync(AbpSession.UserId.Value));
    }

    [UnitOfWork]
    public async Task<GeneralInformationDto> GetByIdAsync(long id)
    {
        var result = await _repository.GetAsync(id);
        return ObjectMapper.Map<GeneralInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<GeneralInformationDto> CreateAsync(GeneralInformationDto generalInformationDto)
    {
        // Transform input into Entity type
        var input = new GeneralInformation()
        {
            FirstName = generalInformationDto.FirstName,
            LastName = generalInformationDto.LastName,
            MiddleName = generalInformationDto.MiddleName,
            CountryOfResidence = generalInformationDto.CountryOfResidence,
            PlaceOfBirth = generalInformationDto.PlaceOfBirth,
            ProvinceOrStateOfResidence = generalInformationDto.ProvinceOrStateOfResidence,
            CourtAddress = generalInformationDto.CourtAddress,
            CourtName = generalInformationDto.CourtName,
            LegalProcess = generalInformationDto.LegalProcess,
            UserId = generalInformationDto.UserId,
            DateOfBirth = generalInformationDto.DateOfBirth,
            CourtId = generalInformationDto.CourtId,
            CourtProblem = generalInformationDto.CourtProblem,
            IsMarried = generalInformationDto.IsMarried,
            Gender = generalInformationDto.Gender,
            AppearAs = generalInformationDto.AppearAs
        };

        // Insert information into db and save changes
        var result = await _repository.InsertAsync(input);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the corresponding Dto
        return ObjectMapper.Map<GeneralInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<GeneralInformationDto> UpdateAsync(GeneralInformationDto generalInformationDto)
    {
        // Check if user already has added a form
        var checkForPrevious = await _repository.FirstOrDefaultAsync(generalInformationDto.Id);
        if (checkForPrevious == null)
        {
            return null;
        }

        // Transform input into Entity type
        checkForPrevious.FirstName = generalInformationDto.FirstName;
        checkForPrevious.LastName = generalInformationDto.LastName;
        checkForPrevious.MiddleName = generalInformationDto.MiddleName;
        checkForPrevious.CountryOfResidence = generalInformationDto.CountryOfResidence;
        checkForPrevious.PlaceOfBirth = generalInformationDto.PlaceOfBirth;
        checkForPrevious.ProvinceOrStateOfResidence = generalInformationDto.ProvinceOrStateOfResidence;
        checkForPrevious.CourtAddress = generalInformationDto.CourtAddress;
        checkForPrevious.CourtName = generalInformationDto.CourtName;
        checkForPrevious.LegalProcess = generalInformationDto.LegalProcess;
        checkForPrevious.UserId = generalInformationDto.UserId;
        checkForPrevious.DateOfBirth = generalInformationDto.DateOfBirth;
        checkForPrevious.CourtId = generalInformationDto.CourtId;
        checkForPrevious.CourtProblem = generalInformationDto.CourtProblem;
        checkForPrevious.IsMarried = generalInformationDto.IsMarried;
        checkForPrevious.Gender = generalInformationDto.Gender;
        checkForPrevious.AppearAs = generalInformationDto.AppearAs;

        // Insert information into db and save changes
        var result = await _repository.UpdateAsync(checkForPrevious);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the corresponding Dto
        return ObjectMapper.Map<GeneralInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        // TODO Implement this!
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
