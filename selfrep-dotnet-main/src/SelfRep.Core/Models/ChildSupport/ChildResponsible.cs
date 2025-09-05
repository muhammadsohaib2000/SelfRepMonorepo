using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.Models.ChildSupport
{
    [Table("ChildSupport.Responsible")]
    public class ChildResponsible : Entity<long>
    {
        public long UserId { get; set; }
        public bool ParentOrGuardian { get; set; } = false;
        public bool IamApplyingToGuardian { get; set; } = false;
        public string? ChildRelationship { get; set; }
        public string? ParentingTime { get; set; }
        public string? ConditionsToParentTime { get; set; }
        public string? ConditionsToRespondentTime { get; set; }
        public bool PersonInCare { get; set; } = false;  
        public bool IamTheChild { get; set; } = false;
        public DateTime? ChildBirthdate { get; set; } 
        public DateTime? SupportOrderDate { get; set; }
        public bool FinancialChanged { get; set; } = false;
        public string? FinancialChanges { get; set; }
        public bool RespondentFinancialChanged { get; set; } = false;
        public string? RespondentFinancialChanges { get; set; }
        public bool SpecialExpenseChanged { get; set; } = false;
        public string? SpecialExpenseChanges { get; set; }
        public bool ChildrenLiveAsFollow { get; set; } = false;  
        public string? ChildrenLiveDetails { get; set; }
        public bool OtherChanges { get; set; } = false;
        public string? OtherDetails { get; set; }
        public string? ChildrenBestInterest { get; set; }
        public bool IWantFinancialFromRespondent { get; set; } = false;
        public DateTime? FinancialRequestDate { get; set; }
        public bool RespondentResponsed { get; set; } = false;
        public bool RespondentNotResponsed { get; set; } = false;
        public double GuessIncome { get; set; }
        public bool IKnowFactsRespondent { get; set; } = false;
        public string? FactsDetails { get; set; }
        public DateTime? UnpaidDate { get; set; }
        public double UnpaidAmount { get; set; }
        public bool AttachedCalculations { get; set; } = false;
        public DateTime? ChildSupportStart { get; set; }
        public string? OtherInformation { get; set; }
        public string? ExpensesDetail { get; set; }
        public bool DoNotAskCourtReduceArrears { get; set; } = false;
        public bool AskCourtReduceArrears { get; set; } = false;
        public double? ArrearsAmount { get; set; }
        public string? ArrearsDetails { get; set; }
        public double? ProposePayingArrearsRate { get; set; }


        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual ICollection<ChildResponsibleDetails> ChildRespDetails { get; set; }

        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual ICollection<ChildDecisions> ChildDecisionsDetails { get; set; }
    }
}
