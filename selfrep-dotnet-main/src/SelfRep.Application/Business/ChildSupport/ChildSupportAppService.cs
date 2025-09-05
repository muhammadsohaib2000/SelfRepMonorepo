using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using NUglify.Helpers;
using SelfRep.Business.ChildSupport.Dto;
using SelfRep.Models;
using SelfRep.Models.ChildSupport;

namespace SelfRep.Business.ChildSupport
{
    public class ChildSupportAppService : SelfRepAppServiceBase, IChildSupportAppService
    {
        private readonly IRepository<ChildResponsible, long> _childSupportRepository;
        private readonly IRepository<ChildResponsibleDetails, long> _childResponsibleDetailsRepository;
        private readonly IRepository<ChildDecisions, long> _childDecisionsRepository;
        private readonly IRepository<ChildExpenses, long> _childExpensesRepository;

        public ChildSupportAppService(
            IRepository<ChildResponsible, long> childSupportRepository, 
            IRepository<ChildResponsibleDetails, long> childResponsibleDetailsRepository,
            IRepository<ChildDecisions, long> childDecisionsRepository,
            IRepository<ChildExpenses, long> childExpensesRepository)
        {
            _childSupportRepository = childSupportRepository;
            _childResponsibleDetailsRepository = childResponsibleDetailsRepository;
            _childDecisionsRepository = childDecisionsRepository;
            _childExpensesRepository = childExpensesRepository;
        }               

        public async Task<ChildResponsibleDto> GetChildResponsibleAsync()
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            return await GetChildResponsibleByUserIdAsync(AbpSession.UserId.Value);
        }

        public async Task<ChildResponsibleDto> GetChildResponsibleByUserIdAsync(long userId)
        {
            var result = await _childSupportRepository.FirstOrDefaultAsync(o => o.UserId == userId);
            result = await FillChildResponsibleInfo(result);

            var dataResult = new ChildResponsibleDto() {};
            this.ObjectMapper.Map(result, dataResult);

            return dataResult;
        }

        private async Task<ChildResponsible> FillChildResponsibleInfo(ChildResponsible input)
        {
            if (input == null)
            {
                return null;
            }

            var collection1 = await _childResponsibleDetailsRepository.GetAllListAsync(e => e.ChildResponsibleId == input.Id);
            input.ChildRespDetails = collection1;

            var collection2 = await _childDecisionsRepository.GetAllListAsync(e => e.Id == input.Id);
            input.ChildDecisionsDetails = collection2;

            return input;
        }

        private async Task CleanPreviousChildResponsibleAsync()
        {
            
           var element = _childSupportRepository.
                            GetAllIncluding(x => x.ChildDecisionsDetails, y => y.ChildRespDetails)
                            .ToList().Where(z => z.UserId == AbpSession.UserId.Value)
                            .FirstOrDefault();
            if (element == null) {
                return;
            }

            if (element.ChildDecisionsDetails.Count > 0) {
                foreach (var item in element.ChildDecisionsDetails)
                {
                    await _childDecisionsRepository.DeleteAsync(item.Id);
                    await CurrentUnitOfWork.SaveChangesAsync();
                }
            }

            if (element.ChildRespDetails.Count > 0)
            {
                foreach (var item in element.ChildRespDetails)
                {
                    await _childResponsibleDetailsRepository.DeleteAsync(item.Id);
                    await CurrentUnitOfWork.SaveChangesAsync();
                }
            }

            await _childSupportRepository.DeleteAsync(element.Id);
            await CurrentUnitOfWork.SaveChangesAsync();
        }
        public async Task<ChildResponsibleDto> CreateChildResponsibleAsync(ChildResponsibleAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }
                      
            var ChildResponsibleCollection = new List<ChildResponsibleDetails>();
            var childDecisionSCollection = new List<ChildDecisions>();

            foreach (var childResp in input.ChildRespDetails)
            {
                ChildResponsibleCollection.Add(new ChildResponsibleDetails
                {
                    ChildrenId = childResp.ChildrenId,
                    Caregiver = childResp.Caregiver,
                    ParentCare= childResp.ParentCare,
                    MedicalInsurance= childResp.MedicalInsurance,
                    Health = childResp.Health,
                    PrimarySchool = childResp.PrimarySchool,
                    PostSecondarySchool= childResp.PostSecondarySchool,
                    Extracurricular = childResp.Extracurricular
                });
            }

            foreach (var childDecision in input.ChildDecisionsDetails)
            {
                childDecisionSCollection.Add(new ChildDecisions
                {
                    AnswerToNotice = childDecision.AnswerToNotice,
                    Associated = childDecision.Associated,
                    Consent = childDecision.Consent,
                    Cultural = childDecision.Cultural,
                    Education = childDecision.Education,
                    Extracurricular = childDecision.Extracurricular,
                    HealthRelated = childDecision.HealthRelated,
                    LegalProceeding = childDecision.LegalProceeding,
                    PlaceOfResidence = childDecision.PlaceOfResidence,
                    ReceiveAnyService = childDecision.ReceiveAnyService,
                    ShouldWork = childDecision.ShouldWork,
                    Spiritual = childDecision.Spiritual,
                    TemporaryPerson = childDecision.TemporaryPerson,
                    Other = childDecision.Other,
                    OtherDetails = childDecision.OtherDetails,
                });
            }

            var newEntity = new ChildResponsible
            {
                UserId = AbpSession.UserId.Value,
                ParentOrGuardian = input.ParentOrGuardian,
                IamApplyingToGuardian = input.IamApplyingToGuardian,
                ChildRelationship = input.ChildRelationship,
                ParentingTime = input.ParentingTime,
                ConditionsToParentTime = input.ConditionsToParentTime,
                ConditionsToRespondentTime = input.ConditionsToRespondentTime,
                PersonInCare = input.PersonInCare,
                IamTheChild = input.IamTheChild,
                ChildBirthdate = input.ChildBirthdate,
                SupportOrderDate = input.SupportOrderDate,
                FinancialChanged = input.FinancialChanged,
                FinancialChanges = input.FinancialChanges,
                RespondentFinancialChanged = input.RespondentFinancialChanged,
                RespondentFinancialChanges = input.RespondentFinancialChanges,
                SpecialExpenseChanged = input.SpecialExpenseChanged,
                SpecialExpenseChanges = input.SpecialExpenseChanges,
                ChildrenLiveAsFollow = input.ChildrenLiveAsFollow,
                ChildrenLiveDetails = input.ChildrenLiveDetails,
                OtherChanges = input.OtherChanges,
                OtherDetails = input.OtherDetails,
                ChildrenBestInterest = input.ChildrenBestInterest,
                ChildRespDetails = ChildResponsibleCollection,
                ChildDecisionsDetails = childDecisionSCollection,
                IWantFinancialFromRespondent = input.IWantFinancialFromRespondent,
                FinancialRequestDate = input.FinancialRequestDate,
                RespondentResponsed = input.RespondentResponsed,
                RespondentNotResponsed = input.RespondentNotResponsed,
                GuessIncome = input.GuessIncome,
                IKnowFactsRespondent = input.IKnowFactsRespondent,
                FactsDetails = input.FactsDetails,
                UnpaidDate = input.UnpaidDate,
                UnpaidAmount = input.UnpaidAmount,
                AttachedCalculations = input.AttachedCalculations,
                ChildSupportStart = input.ChildSupportStart,
                OtherInformation = input.OtherInformation,
                ExpensesDetail = input.ExpensesDetail,
                DoNotAskCourtReduceArrears = input.DoNotAskCourtReduceArrears,
                AskCourtReduceArrears = input.AskCourtReduceArrears,
                ArrearsDetails= input.ArrearsDetails,
                ArrearsAmount= input.ArrearsAmount,
                ProposePayingArrearsRate = input.ProposePayingArrearsRate
            };

            var result = await _childSupportRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<ChildResponsibleDto>(result);
        }

        public async Task<ChildResponsibleDto> UpdateChildResponsibleAsync(ChildResponsibleDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            await CleanPreviousChildResponsibleAsync();

            var ChildResponsibleCollection = new List<ChildResponsibleDetails>();
            var childDecisionSCollection = new List<ChildDecisions>();

            foreach (var childResp in input.ChildRespDetails)
            {
                ChildResponsibleCollection.Add(new ChildResponsibleDetails
                {
                    ChildrenId = childResp.ChildrenId,
                    Caregiver = childResp.Caregiver,
                    ParentCare = childResp.ParentCare,
                    MedicalInsurance = childResp.MedicalInsurance,
                    Health = childResp.Health,
                    PrimarySchool = childResp.PrimarySchool,
                    PostSecondarySchool = childResp.PostSecondarySchool,
                    Extracurricular = childResp.Extracurricular
                });
            }

            foreach (var childDecision in input.ChildDecisionsDetails)
            {
                childDecisionSCollection.Add(new ChildDecisions
                {
                    AnswerToNotice = childDecision.AnswerToNotice,
                    Associated = childDecision.Associated,
                    Consent = childDecision.Consent,
                    Cultural = childDecision.Cultural,
                    Education = childDecision.Education,
                    Extracurricular = childDecision.Extracurricular,
                    HealthRelated = childDecision.HealthRelated,
                    LegalProceeding = childDecision.LegalProceeding,
                    PlaceOfResidence = childDecision.PlaceOfResidence,
                    ReceiveAnyService = childDecision.ReceiveAnyService,
                    ShouldWork = childDecision.ShouldWork,
                    Spiritual = childDecision.Spiritual,
                    TemporaryPerson = childDecision.TemporaryPerson,
                    Other = childDecision.Other,
                    OtherDetails = childDecision.OtherDetails,
                });
            }

            var newEntity = new ChildResponsible
            {
                UserId = AbpSession.UserId.Value,
                ParentOrGuardian = input.ParentOrGuardian,
                IamApplyingToGuardian = input.IamApplyingToGuardian,
                ChildRelationship = input.ChildRelationship,
                ParentingTime = input.ParentingTime,
                ConditionsToParentTime = input.ConditionsToParentTime,
                ConditionsToRespondentTime = input.ConditionsToRespondentTime,
                PersonInCare = input.PersonInCare,
                IamTheChild = input.IamTheChild,
                ChildBirthdate = input.ChildBirthdate,
                SupportOrderDate = input.SupportOrderDate,
                FinancialChanged = input.FinancialChanged,
                FinancialChanges = input.FinancialChanges,
                RespondentFinancialChanged = input.RespondentFinancialChanged,
                RespondentFinancialChanges = input.RespondentFinancialChanges,
                SpecialExpenseChanged = input.SpecialExpenseChanged,
                SpecialExpenseChanges = input.SpecialExpenseChanges,
                ChildrenLiveAsFollow = input.ChildrenLiveAsFollow,
                ChildrenLiveDetails = input.ChildrenLiveDetails,
                OtherChanges = input.OtherChanges,
                OtherDetails = input.OtherDetails,
                ChildrenBestInterest = input.ChildrenBestInterest,
                ChildRespDetails = ChildResponsibleCollection,
                ChildDecisionsDetails = childDecisionSCollection,
                IWantFinancialFromRespondent = input.IWantFinancialFromRespondent,
                FinancialRequestDate = input.FinancialRequestDate,
                RespondentResponsed = input.RespondentResponsed,
                RespondentNotResponsed = input.RespondentNotResponsed,
                GuessIncome = input.GuessIncome,
                IKnowFactsRespondent = input.IKnowFactsRespondent,
                FactsDetails = input.FactsDetails,
                UnpaidDate = input.UnpaidDate,
                UnpaidAmount = input.UnpaidAmount,
                AttachedCalculations = input.AttachedCalculations,
                ChildSupportStart = input.ChildSupportStart,
                OtherInformation = input.OtherInformation,
                ExpensesDetail = input.ExpensesDetail,
                DoNotAskCourtReduceArrears = input.DoNotAskCourtReduceArrears,
                AskCourtReduceArrears = input.AskCourtReduceArrears,
                ArrearsDetails = input.ArrearsDetails,
                ArrearsAmount = input.ArrearsAmount,
                ProposePayingArrearsRate = input.ProposePayingArrearsRate
            };

            var result = await _childSupportRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<ChildResponsibleDto>(result);
        } 

        public async Task<string> GetChildExpenseByColumnName(string columnName)
        {
            var childExpense = await _childExpensesRepository.FirstOrDefaultAsync(x => x.ColumnName == columnName);
            
            if (childExpense == null) {
                return null;
            }

            return childExpense.Expense.ToString();
        }

        [UnitOfWork]
        public async Task<bool> DeleteChildExpenseByUserId(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    var model = await _childSupportRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                    if (model != null)
                    {
                        await _childSupportRepository.DeleteAsync(model);
                        await CurrentUnitOfWork.SaveChangesAsync();
                        return true;
                    }
                    return false;
                }
                catch (System.Exception)
                {
                    throw;
                }
            }
        }
    }
}
