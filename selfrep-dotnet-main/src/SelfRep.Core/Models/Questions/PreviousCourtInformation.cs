using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions;
[Table("Question_PreviousCourtInformation")]
public class PreviousCourtInformation : Entity<long>
{
    public bool PreviousCourtOrder { get; set; }
    public string CourtCity { get; set; }
    public string CourtJudge { get; set; }
    public DateTime CourtDate { get; set; }

    public bool PreviousSeparationAgreement { get; set; }
    public DateTime SeparationDate { get; set; }

    public long UserId { get; set; }
}
