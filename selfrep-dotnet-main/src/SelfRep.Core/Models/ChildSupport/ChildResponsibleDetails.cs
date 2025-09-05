using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.ChildSupport
{
    [Table("ChildSupport.ResponsibleDetails")]
    public class ChildResponsibleDetails : Entity<long>
    {
        public long ChildrenId { get; set; }
        public string? ChildrenName { get; set; }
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
       // public ChildResponsible ChildResponsible { get; set; } 
    }
}
