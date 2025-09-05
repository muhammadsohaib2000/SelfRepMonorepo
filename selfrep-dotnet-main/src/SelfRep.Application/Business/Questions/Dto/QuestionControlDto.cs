using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Dto;

[AutoMapFrom(typeof(QuestionControl))]
[AutoMapTo(typeof(QuestionControl))]
public class QuestionControlDto : EntityDto<long>
{
    public long UserId { get; set; }
    public bool CanEditGeneralInformation { get; set; }
    public bool CanEditAddressInformation { get; set; }
    public bool CanEditExSpouseInformation { get; set; }
    public bool CanEditRespondentInformation { get; set; }
    public bool CanEditChildrenInformation { get; set; }
    public bool CanEditEmploymentInformation { get; set; }
    public bool CanEditRespondentEmploymentInformation { get; set; }
    public bool CanEditPreviousApplications { get; set; }
}
