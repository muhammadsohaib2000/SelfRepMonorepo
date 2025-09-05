using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models.ChildSupport;

namespace SelfRep.Business.ChildSupport.Dto
{
    [AutoMapTo(typeof(ChildResponsible))]
    [AutoMapFrom(typeof(ChildResponsible))]
    public class ChildResponsibleDto : EntityDto<long>
    {
        public long UserId { get; set; }
        public bool ParentOrGuardian { get; set; } 
        public bool IamApplyingToGuardian { get; set; } 
        public string? ChildRelationship { get; set; }
        public string? ParentingTime { get; set; }
        public string? ConditionsToParentTime { get; set; }
        public string? ConditionsToRespondentTime { get; set; }
        public bool PersonInCare { get; set; }
        public bool IamTheChild { get; set; } 
        public DateTime? ChildBirthdate { get; set; }
        public DateTime? SupportOrderDate { get; set; }
        public bool FinancialChanged { get; set; }
        public string? FinancialChanges { get; set; }
        public bool RespondentFinancialChanged { get; set; }
        public string? RespondentFinancialChanges { get; set; }
        public bool SpecialExpenseChanged { get; set; } 
        public string? SpecialExpenseChanges { get; set; }
        public bool ChildrenLiveAsFollow { get; set; }
        public string? ChildrenLiveDetails { get; set; }
        public bool OtherChanges { get; set; }
        public string? OtherDetails { get; set; }
        public string? ChildrenBestInterest { get; set; }
        public bool IWantFinancialFromRespondent { get; set; } 
        public DateTime? FinancialRequestDate { get; set; }
        public bool RespondentResponsed { get; set; }
        public bool RespondentNotResponsed { get; set; } 
        public double GuessIncome { get; set; }
        public bool IKnowFactsRespondent { get; set; } 
        public string? FactsDetails { get; set; }
        public DateTime? UnpaidDate { get; set; }
        public double UnpaidAmount { get; set; }
        public bool AttachedCalculations { get; set; }
        public DateTime? ChildSupportStart { get; set; }
        public string? OtherInformation { get; set; }
        public string? ExpensesDetail { get; set; }
        public bool DoNotAskCourtReduceArrears { get; set; } = false;
        public bool AskCourtReduceArrears { get; set; } = false;
        public double? ArrearsAmount { get; set; }
        public string? ArrearsDetails { get; set; }
        public double? ProposePayingArrearsRate { get; set; }

        public virtual ICollection<ChildResponsibleDetails> ChildRespDetails { get; set; }
        public virtual ICollection<ChildDecisions> ChildDecisionsDetails { get; set; }
    }
}
