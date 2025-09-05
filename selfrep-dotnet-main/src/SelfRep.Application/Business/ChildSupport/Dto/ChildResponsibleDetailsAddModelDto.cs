using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SelfRep.Business.ChildSupport.Dto
{
    public class ChildResponsibleDetailsAddModelDto
    {
        public long ChildrenId { get; set; }
        /*public string Expense { get; set; }
        public double value { get; set; }*/
        public double? Caregiver { get; set; }
        public double? ParentCare { get; set; }
        public double? MedicalInsurance { get; set; }
        public double? Health { get; set; }
        public double? PrimarySchool { get; set; }
        public double? PostSecondarySchool { get; set; }
        public double? Extracurricular { get; set; }
        public long ChildResponsibleId { get; set; }
    }
}
