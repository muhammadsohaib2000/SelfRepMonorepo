using System;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions;

[Table("Question_ChildrenInformation")]
public class ChildrenInformation : Entity<long>
{
    public string FullName { get; set; }
    public string FirstName { get; set; }
    public string MiddleName { get; set; }
    public string LastName { get; set; }
    public DateTime DateOfBirth { get; set; }
    public string Age { get; set; }
    public string Grade { get; set; }
    public string School { get; set; }
    public string? LiveWithParent { get; set; }
    public string Residence { get; set; }    
    public long UserId { get; set; }
    [DefaultValue(false)] public bool IsEmployed { get; set; }
    [DefaultValue(0)] public double Income { get; set; }    
}

