using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using JetBrains.Annotations;

namespace SelfRep.Models.Questions;

[Table("Question_ExSpouseInformation")]
public class ExSpouseInformation : Entity<long>
{
    public bool Married { get; set; }
    public DateTime StartedLivingTogether { get; set; }
    public DateTime DateOfMarriage { get; set; }
    public string MarriageCityOrTown { get; set; }
    public DateTime SeparationDate { get; set; }
    public string BirthName { get; set; }
    public string PriorName { get; set; }
    public bool HaveChild { get; set; }
    public long UserId { get; set; }
    [CanBeNull] public string Address { get; set; }
    public bool NeverLivedTogether { get; set; } = false;
    public bool StillLivingTogether { get; set; } = false;
}
