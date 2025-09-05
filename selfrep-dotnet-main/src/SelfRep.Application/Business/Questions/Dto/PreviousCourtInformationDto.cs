using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;

namespace SelfRep.Business.Questions.Dto;

[AutoMapFrom(typeof(Models.Questions.PreviousCourtInformation))]
[AutoMapTo(typeof(Models.Questions.PreviousCourtInformation))]
public class PreviousCourtInformationDto : EntityDto<long>
{
    public bool PreviousCourtOrder { get; set; }
    public string CourtCity { get; set; }
    public string CourtJudge { get; set; }
    public DateTime CourtDate { get; set; }

    public bool PreviousSeparationAgreement { get; set; }
    public DateTime SeparationDate { get; set; }

    public long UserId { get; set; }

}
