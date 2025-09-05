using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class PreviousCourtInformationAppService : SelfRepAppServiceBase, IPreviousCourtInformationAppService
{
    private readonly IRepository<PreviousCourtInformation, long> _repository;

    public PreviousCourtInformationAppService(IRepository<Models.Questions.PreviousCourtInformation, long> repository)
    {
        _repository = repository;
    }

    [UnitOfWork]
    public async Task<PreviousCourtInformationDto> GetByUserIdAsync(long userId)
    {
        var result = await _repository.FirstOrDefaultAsync(gi => gi.UserId == userId);
        return result != null ? ObjectMapper.Map<PreviousCourtInformationDto>(result) : null;
    }

    [UnitOfWork]
    public async Task<PreviousCourtInformationDto> GetByIdAsync(long id)
    {
        var result = await _repository.GetAsync(id);
        return result != null ? ObjectMapper.Map<PreviousCourtInformationDto>(result) : null;
    }

    [UnitOfWork]
    public async Task<PreviousCourtInformationDto> CreateAsync(PreviousCourtInformationDto previousCourtInformationDto)
    {
        // Transform input into Entity type
        var input = new PreviousCourtInformation
        {
            CourtCity = previousCourtInformationDto.CourtCity,
            CourtDate = previousCourtInformationDto.CourtDate,
            CourtJudge = previousCourtInformationDto.CourtJudge,
            SeparationDate = previousCourtInformationDto.SeparationDate,
            UserId = previousCourtInformationDto.UserId,
            PreviousCourtOrder = previousCourtInformationDto.PreviousCourtOrder,
            PreviousSeparationAgreement = previousCourtInformationDto.PreviousSeparationAgreement
        };

        // Insert information into db and save changes
        var result = await _repository.InsertAsync(input);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the corresponding Dto
        return ObjectMapper.Map<PreviousCourtInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<PreviousCourtInformationDto> UpdateAsync(PreviousCourtInformationDto previousCourtInformationDto)
    {
        // Check if user already has added a form
        var checkForPrevious = await _repository.FirstOrDefaultAsync(previousCourtInformationDto.Id);
        if (checkForPrevious == null)
        {
            return null;
        }

        // Transform input into Entity type
        checkForPrevious.CourtCity = previousCourtInformationDto.CourtCity;
        checkForPrevious.CourtDate = previousCourtInformationDto.CourtDate;
        checkForPrevious.CourtJudge = previousCourtInformationDto.CourtJudge;
        checkForPrevious.SeparationDate = previousCourtInformationDto.SeparationDate;
        checkForPrevious.UserId = previousCourtInformationDto.UserId;
        checkForPrevious.PreviousCourtOrder = previousCourtInformationDto.PreviousCourtOrder;
        checkForPrevious.PreviousSeparationAgreement = previousCourtInformationDto.PreviousSeparationAgreement;

        // Insert information into db and save changes
        var result = await _repository.UpdateAsync(checkForPrevious);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the corresponding Dto
        return ObjectMapper.Map<PreviousCourtInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<PreviousCourtInformationDto> DeleteById(long id)
    {
        // TODO Implement this!
        throw new System.NotImplementedException();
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
