using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using JetBrains.Annotations;
using SelfRep.Models.Questions.EmploymentType;

namespace SelfRep.Models.Financial.Income;

[Table("Financial.Income.IncomeInformation")]
public class IncomeInformation : Entity<long>
{
    public long UserId { get; set; }
    public EmploymentStatus EmploymentStatus { get; set; }

    // Only if EmploymentStatus == 0
    [CanBeNull] public string EmployerName { get; set; }
    [CanBeNull] public string EmployerAddress { get; set; }

    // Only if EmploymentStatus == 1
    [CanBeNull] public string CompanyName { get; set; }
    [CanBeNull] public string CompanyAddress { get; set; }

    //Only if EmploymentStatus == 2
    public DateTimeOffset? NotEmployedSince { get; set; }

    // Document upload
    // * Pay cheque stub
    // * Social assistance stub
    // * Pension stub
    // * Worker's compensation stub
    // * Employment insurance stub
    // * Last record of employment
    // * Statement of income and expenses
    // * Professional activities (for self-employees)
    // * other (letter from employer confirming income)

    public double GrossIncome { get; set; }

    // Document upload
    // * A copy of my personal income tax returns for each of the past three taxation years, including any materials that were filed with the returns.
    // * A copy of my notices of assessment and any notices of reassessment for each of the past three taxation years
    // * Where my notices of assessment and reassessment are unavailable for any of the past three taxation years or where I have not filed a return for any of the past three taxation years, an Income and Deductions printout from the Canada Revenue Agency for each of those years, whether or not I filed an income tax return
    
    // OR I'm indian
    public bool ImIndian { get; set; }
    
    public virtual ICollection<IncomeSource> IncomeSources { get; set; }
    public virtual ICollection<OtherBenefit> OtherBenefits { get; set; }
    public virtual ICollection<Last3Incomes> Last3IncomesList { get; set; } 

}

public enum EmploymentStatus
{
    Employee, SelfEmployee, NotEmployed
}

