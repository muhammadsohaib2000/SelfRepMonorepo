using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using SelfRep.Models.Judicial;

namespace SelfRep.Models.Questions;

[Table("Question_GeneralInformation")]
public class GeneralInformation : Entity<long>
{
    public string FirstName { get; set; }
    public string MiddleName { get; set; }
    public string LastName { get; set; }
    public string CountryOfResidence { get; set; }
    public string ProvinceOrStateOfResidence { get; set; }
    public string PlaceOfBirth { get; set; }
    public string CourtAddress { get; set; }
    public string CourtName { get; set; }
    public long LegalProcess { get; set; }
    public DateTime DateOfBirth { get; set; }
    public long UserId { get; set; }
    public string? CourtProblem { get; set; }
    public bool? IsMarried { get; set; }
    public long? CourtId { get; set; }
    public Courts? Court { get; set; }   
    public string? Gender { get; set; }
    public string? AppearAs { get; set; } = "Applicant";
}
