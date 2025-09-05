using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class SpouseInformationAppService : SelfRepAppServiceBase, ISpouseInformationAppService
{
    private readonly IRepository<SpouseInformation, long> _repository;

    public SpouseInformationAppService(IRepository<SpouseInformation, long> repository)
    {
        _repository = repository;
    }

    public async Task<SpouseInformationDto> GetByUserIdAsync(long userId)
    {
        var result = await GetSpouseByUserIdAsync(userId);
        return ObjectMapper.Map<SpouseInformationDto>(result);
    }

    private async Task<SpouseInformation> GetSpouseByUserIdAsync(long userId)
    {
        return await this._repository.FirstOrDefaultAsync(s => s.UserId == userId);
    }

    public async Task<SpouseInformationDto> GetAsync()
    {
        if (!this.AbpSession.UserId.HasValue)
        {
            return null;
        }

        return ObjectMapper.Map<SpouseInformationDto>(await GetSpouseByUserIdAsync(this.AbpSession.UserId.Value));
    }

    public async Task<SpouseInformationDto> GetByIdAsync(long id)
    {
        return ObjectMapper.Map<SpouseInformationDto>(await _repository.GetAsync(id));
    }

    public async Task<SpouseInformationDto> CreateAsync(SpouseInformationDto spouseInformationDto)
    {
        var input = new SpouseInformation()
        {
            IsCurrentSpouse = spouseInformationDto.IsCurrentSpouse,
            SpouseName = spouseInformationDto.SpouseName,
            BirthDate = spouseInformationDto.BirthDate,
            PlaceOfBirth = spouseInformationDto.PlaceOfBirth,
            CurrentAddress = spouseInformationDto.CurrentAddress,
            CountryOfResidence = spouseInformationDto?.CountryOfResidence,
            ProvinceOrStateOfResidence = spouseInformationDto.ProvinceOrStateOfResidence,
            TimeLivingInAddress = spouseInformationDto.TimeLivingInAddress,
            PhoneNumber = spouseInformationDto.PhoneNumber,
            CellPhoneNumber = spouseInformationDto.CellPhoneNumber,
            EmailAddress = spouseInformationDto.EmailAddress,
            WerePreviouslyMarried = spouseInformationDto.WerePreviouslyMarried,
            WerePreviouslyDivorced = spouseInformationDto.WerePreviouslyDivorced,
            PreviousDivorceOrderCity = spouseInformationDto.PreviousDivorceOrderCity,
            WereYouPreviouslyMarried = spouseInformationDto.WereYouPreviouslyMarried,
            WereYouPreviouslyDivorced = spouseInformationDto.WereYouPreviouslyDivorced,
            YourPreviousDivorceOrderCity = spouseInformationDto.YourPreviousDivorceOrderCity,
            YourDateOfDivorce = spouseInformationDto.YourDateOfDivorce,
            UserId = spouseInformationDto.UserId,
            Gender = spouseInformationDto.Gender
        };

        var result = await _repository.InsertAsync(input);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<SpouseInformationDto>(result);
    }

    public async Task<SpouseInformationDto> UpdateAsync(SpouseInformationDto spouseInformationDto)
    {
        // Check if user already has added a spouse
        var checkForPrevious = await _repository.FirstOrDefaultAsync(spouseInformationDto.Id);
        if (checkForPrevious == null)
        {
            return null;
        }

        checkForPrevious.IsCurrentSpouse = spouseInformationDto.IsCurrentSpouse;
        checkForPrevious.SpouseName = spouseInformationDto.SpouseName;
        checkForPrevious.BirthDate = spouseInformationDto.BirthDate;
        checkForPrevious.PlaceOfBirth = spouseInformationDto.PlaceOfBirth;
        checkForPrevious.CurrentAddress = spouseInformationDto.CurrentAddress;
        checkForPrevious.CountryOfResidence = spouseInformationDto?.CountryOfResidence;
        checkForPrevious.ProvinceOrStateOfResidence = spouseInformationDto.ProvinceOrStateOfResidence;
        checkForPrevious.TimeLivingInAddress = spouseInformationDto.TimeLivingInAddress;
        checkForPrevious.PhoneNumber = spouseInformationDto.PhoneNumber;
        checkForPrevious.CellPhoneNumber = spouseInformationDto.CellPhoneNumber;
        checkForPrevious.EmailAddress = spouseInformationDto.EmailAddress;
        checkForPrevious.WerePreviouslyMarried = spouseInformationDto.WerePreviouslyMarried;
        checkForPrevious.WerePreviouslyDivorced = spouseInformationDto.WerePreviouslyDivorced;
        checkForPrevious.PreviousDivorceOrderCity = spouseInformationDto.PreviousDivorceOrderCity;
        checkForPrevious.WereYouPreviouslyMarried = spouseInformationDto.WereYouPreviouslyMarried;
        checkForPrevious.WereYouPreviouslyDivorced = spouseInformationDto.WereYouPreviouslyDivorced;
        checkForPrevious.YourPreviousDivorceOrderCity = spouseInformationDto.YourPreviousDivorceOrderCity;
        checkForPrevious.YourDateOfDivorce = spouseInformationDto.YourDateOfDivorce;
        checkForPrevious.UserId = spouseInformationDto.UserId;
        checkForPrevious.Gender = spouseInformationDto.Gender;

        var result = await _repository.UpdateAsync(checkForPrevious);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<SpouseInformationDto>(result);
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
