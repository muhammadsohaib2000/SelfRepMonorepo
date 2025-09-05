using System;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class QuestionControlAppService : SelfRepAppServiceBase, IQuestionControlAppService
{
    private readonly IRepository<QuestionControl, long> _repository;
    private readonly IRepository<GeneralInformation, long> _generalInformationRepository;
    private readonly IRepository<AddressInformation, long> _addressInformationRepository;
    private readonly IRepository<ExSpouseInformation, long> _exSpouseInformationRepository;
    private readonly IRepository<SpouseInformation, long> _respondentInformationRepository;
    private readonly IRepository<ChildrenInformation, long> _childrenInformationRepository;
    private readonly IRepository<EmploymentInformation, long> _employmentInformationRepository;
    private readonly IRepository<PreviousCourtInformation, long> _previousInformationRepository;

    private readonly int TotalQuestions = 8;

    public QuestionControlAppService(IRepository<QuestionControl, long> repository,
        IRepository<GeneralInformation, long> generalInformationRepository,
        IRepository<AddressInformation, long> addressInformationRepository,
        IRepository<ExSpouseInformation, long> exSpouseInformationRepository,
        IRepository<SpouseInformation, long> respondentInformationRepository,
        IRepository<ChildrenInformation, long> childrenInformationRepository,
        IRepository<EmploymentInformation, long> employmentInformationRepository,
        IRepository<PreviousCourtInformation, long> previousInformationRepository)
    {
        _repository = repository;
        _generalInformationRepository = generalInformationRepository;
        _addressInformationRepository = addressInformationRepository;
        _exSpouseInformationRepository = exSpouseInformationRepository;
        _respondentInformationRepository = respondentInformationRepository;
        _childrenInformationRepository = childrenInformationRepository;
        _employmentInformationRepository = employmentInformationRepository;
        _previousInformationRepository = previousInformationRepository;
    }

    [UnitOfWork]
    public async Task<QuestionControlDto> GetUserQuestionControlAsync()
    {
        var currentUser = await GetCurrentUserAsync();
        if (currentUser == null)
        {
            return null;
        }

        var result = await GetUserQuestionControlAsync(currentUser.Id);
        return result;
    }

    private async Task<QuestionControlDto> GetUserQuestionControlAsync(long userId)
    {
        var result = await _repository.FirstOrDefaultAsync(qc => qc.UserId == userId);
        return ObjectMapper.Map<QuestionControlDto>(result);
    }

    [UnitOfWork]
    public async Task<QuestionControlDto> CreateAsync(QuestionControlDto questionControl)
    {
        var input = new QuestionControl()
        {
            UserId = questionControl.UserId,
            CanEditGeneralInformation = questionControl.CanEditGeneralInformation,
            CanEditAddressInformation = questionControl.CanEditAddressInformation,
            CanEditExSpouseInformation = questionControl.CanEditExSpouseInformation,
            CanEditRespondentInformation = questionControl.CanEditRespondentInformation,
            CanEditChildrenInformation = questionControl.CanEditChildrenInformation,
            CanEditEmploymentInformation = questionControl.CanEditEmploymentInformation,
            CanEditRespondentEmploymentInformation = questionControl.CanEditRespondentEmploymentInformation,
            CanEditPreviousApplications = questionControl.CanEditPreviousApplications
        };

        // Insert information into db and save changes
        var result = await _repository.InsertAsync(input);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the corresponding Dto
        return ObjectMapper.Map<QuestionControlDto>(result);
    }

    [UnitOfWork]
    public async Task<QuestionControlDto> UpdateAsync(QuestionControlDto questionControl)
    {
        var existingQuestionControl = await _repository.FirstOrDefaultAsync(questionControl.Id);
        if (existingQuestionControl == null)
        {
            return null;
        }

        existingQuestionControl.UserId = questionControl.UserId;
        existingQuestionControl.CanEditGeneralInformation = questionControl.CanEditGeneralInformation;
        existingQuestionControl.CanEditAddressInformation = questionControl.CanEditAddressInformation;
        existingQuestionControl.CanEditExSpouseInformation = questionControl.CanEditExSpouseInformation;
        existingQuestionControl.CanEditRespondentInformation = questionControl.CanEditRespondentInformation;
        existingQuestionControl.CanEditChildrenInformation = questionControl.CanEditChildrenInformation;
        existingQuestionControl.CanEditEmploymentInformation = questionControl.CanEditEmploymentInformation;
        existingQuestionControl.CanEditRespondentEmploymentInformation = questionControl.CanEditRespondentEmploymentInformation;
        existingQuestionControl.CanEditPreviousApplications = questionControl.CanEditPreviousApplications;

        // Insert information into db and save changes
        var result = await _repository.UpdateAsync(existingQuestionControl);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the corresponding Dto
        return ObjectMapper.Map<QuestionControlDto>(result);
    }

    [UnitOfWork]
    public async Task<bool> LockQuestion(Question questionToLock)
    {
        if (!await ToggleQuestion(questionToLock, true))
        {
            return false;
        }

        await CurrentUnitOfWork.SaveChangesAsync();
        return true;
    }

    [UnitOfWork]
    public async Task<bool> UnlockQuestion(Question questionToUnlock)
    {
        if (!await ToggleQuestion(questionToUnlock, false))
        {
            return false;
        }

        await CurrentUnitOfWork.SaveChangesAsync();
        return true;
    }

    private async Task<bool> ToggleQuestion(Question question, bool value)
    {
        var userQuestionControl = await GetUserQuestionControlAsync();
        if (userQuestionControl == null)
        {
            return false;
        }

        switch (question)
        {
            case Question.GeneralInformation:
                userQuestionControl.CanEditGeneralInformation = value;
                break;
            case Question.AddressInformation:
                userQuestionControl.CanEditAddressInformation = value;
                break;
            case Question.ExSpouseInformation:
                userQuestionControl.CanEditExSpouseInformation = value;
                break;
            case Question.SpouseInformation:
                userQuestionControl.CanEditRespondentInformation = value;
                break;
            case Question.ChildrenInformation:
                userQuestionControl.CanEditChildrenInformation = value;
                break;
            case Question.EmploymentInformation:
                userQuestionControl.CanEditEmploymentInformation = value;
                break;
            case Question.RespondentEmploymentInformation:
                userQuestionControl.CanEditRespondentEmploymentInformation = value;
                break;
            case Question.PreviousApplications:
                userQuestionControl.CanEditPreviousApplications = value;
                break;
            default:
                return false;
        }

        return true;
    }

    [UnitOfWork]
    public async Task<FormStatus> GetFormStatus()
    {
        var questions = 0;
        if (!AbpSession.UserId.HasValue)
        {
            return FormStatus.Error;
        }

        var userId = AbpSession.UserId.Value;

        var generalInformation = await _generalInformationRepository.FirstOrDefaultAsync(g => g.UserId == userId);
        if (generalInformation != null)
        {
            questions += 1;
        }

        var addressInformation = await _addressInformationRepository.FirstOrDefaultAsync(a => a.UserId == userId);
        if (addressInformation != null)
        {
            questions += 1;
        }

        var exSpouseInformation = await _exSpouseInformationRepository.GetAllListAsync(e => e.UserId == userId);
        if (exSpouseInformation.Count > 0 && exSpouseInformation[0].BirthName != "_")
        {
            questions += 1;
        }
        
        var respondentInformation = await _respondentInformationRepository.FirstOrDefaultAsync(r => r.UserId == userId);
        if (respondentInformation != null)
        {
            questions += 1;
        }

        var children = await _childrenInformationRepository.GetAllListAsync(c => c.UserId == userId);
        //if (children.Count > 0 && children[0].Age != 0 && children[0].Age != 999)
        if (children.Count > 0)
        {
            questions += 1;
        }

        var employment = await _employmentInformationRepository.GetAllListAsync(e => e.UserId == userId);
        if (employment.Count > 0)
        {
            questions += employment.Count;
        }

        var previous = await _previousInformationRepository.FirstOrDefaultAsync(p => p.UserId == userId);
        if (previous != null)
        {
            questions += 1;
        }

        if (questions == 0)
        {
            return FormStatus.Empty;
        }

        return questions == TotalQuestions ? FormStatus.Completed : FormStatus.InProgress;
    }
    
    [UnitOfWork]
    public async Task<FormStatus> GetUserFormStatus(long userId)
    {
        var questions = 0;
        
        var generalInformation = await _generalInformationRepository.FirstOrDefaultAsync(g => g.UserId == userId);
        if (generalInformation != null)
        {
            questions += 1;
        }

        var addressInformation = await _addressInformationRepository.FirstOrDefaultAsync(a => a.UserId == userId);
        if (addressInformation != null)
        {
            questions += 1;
        }

        var exSpouseInformation = await _exSpouseInformationRepository.GetAllListAsync(e => e.UserId == userId);
        if (exSpouseInformation.Count > 0 && exSpouseInformation[0].BirthName != "_")
        {
            questions += 1;
        }
        
        var respondentInformation = await _respondentInformationRepository.FirstOrDefaultAsync(r => r.UserId == userId);
        if (respondentInformation != null)
        {
            questions += 1;
        }

        var children = await _childrenInformationRepository.GetAllListAsync(c => c.UserId == userId);
        //if (children.Count > 0 && children[0].Age != 0 && children[0].Age != 999)
        if (children.Count > 0)
        {
            questions += 1;
        }

        var employment = await _employmentInformationRepository.GetAllListAsync(e => e.UserId == userId);
        if (employment.Count > 0)
        {
            questions += employment.Count;
        }

        var previous = await _previousInformationRepository.FirstOrDefaultAsync(p => p.UserId == userId);
        if (previous != null)
        {
            questions += 1;
        }

        if (questions == 0)
        {
            return FormStatus.Empty;
        }

        return questions == TotalQuestions ? FormStatus.Completed : FormStatus.InProgress;
    }
}

public enum Question
{
    GeneralInformation,
    AddressInformation,
    ExSpouseInformation,
    SpouseInformation,
    ChildrenInformation,
    EmploymentInformation,
    RespondentEmploymentInformation,
    PreviousApplications
}

public enum FormStatus
{
    Empty, InProgress, Completed, Error
}
