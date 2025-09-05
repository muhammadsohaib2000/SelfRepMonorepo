using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions;

public class QuestionControl : Entity<long>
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
