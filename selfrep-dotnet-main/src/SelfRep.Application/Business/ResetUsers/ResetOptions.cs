using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Business.ChildSupport;
using SelfRep.Business.ClaimDivorce;
using SelfRep.Business.DocumentManager;
using SelfRep.Business.FamilyLaw;
using SelfRep.Business.Financial.Assets;
using SelfRep.Business.Financial.DisposedOfProperty;
using SelfRep.Business.Financial.Earners;
using SelfRep.Business.Financial.ExcludedProperties;
using SelfRep.Business.Financial.Expenses;
using SelfRep.Business.Financial.Income;
using SelfRep.Business.Financial.Liabilities;
using SelfRep.Business.Financial.LiabilitiesOnMarriage;
using SelfRep.Business.Questions.Services;

namespace SelfRep.Business.ResetUsers
{
    public class ResetOptions
    {
        public bool GeneralReset { get; set; }
        public bool AddressReset { get; set; }
        public bool EmploymentReset { get; set; }
        public bool SpouseReset { get; set; }
        public bool ExSpouseReset { get; set; }
        public bool ChildrenReset { get; set; }
        public bool PreviousCourtReset { get; set; }
        public bool FinancialExpensesReset { get; set; }
        public bool AssetsReset { get; set; }
        public bool OtherIncomeEarnersReset { get; set; }
        public bool ExcludePropertiesReset { get; set; }
        public bool DisposedPropertyReset { get; set; }
        public bool LiabilitiesReset { get; set; }
        public bool LiabilitiesOnMarriageReset { get; set; }
        public bool IncomeReset { get; set; }
        public bool ChildSupportReset { get; set; }
        public bool ClaimsReset { get; set; }
        public bool OtherClaimsReset { get; set; }
        public bool DefenceReset { get; set; }
        public bool FamilyLawReset { get; set; }
        public bool FamilyPropertyReset { get; set; }
        public bool UserDocumentReset { get; set; }
    }
}
