using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;

namespace SelfRep.Business.Questions.Services;

public interface IQuestionControlAppService
{
    public Task<QuestionControlDto> GetUserQuestionControlAsync();
    public Task<QuestionControlDto> CreateAsync(QuestionControlDto questionControl);
    public Task<QuestionControlDto> UpdateAsync(QuestionControlDto questionControl);
    public Task<bool> LockQuestion(Question questionToLock);
    public Task<bool> UnlockQuestion(Question questionToUnlock);
    public Task<FormStatus> GetFormStatus();
    public Task<FormStatus> GetUserFormStatus(long userId);
}
