using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models;

namespace SelfRep.Business.Profile.Dto
{
    [AutoMapFrom(typeof(ProfileView))]
    [AutoMapTo(typeof(ProfileView))]
    public class ProfileDto : EntityDto<long>
    {
        public ProfileDto()
        {
            Children = new HashSet<Children>();
            Spouse = new HashSet<Spouse>();
            ExSpouse = new HashSet<ExSpouse>();
            Employee = new HashSet<Employee>();
            NotEmployee = new HashSet<NotEmployee>();
            Company = new HashSet<Company>();
        }
        
        public string Firstname { get; set; }
        
        public string Lastname { get; set; }
        
        public string Address { get; set; }
        
        public string ProvinceOrState { get; set; }
        
        public string Country { get; set; }
        
        public string Phone { get; set; }
        
        public string Mobile { get; set; }
        
        public string Email { get; set; }

        public DateTime DateOfBirth { get; set; }

        public string PlaceOfBirth { get; set; }
       
        public string EmploymentStatus { get; set; }
        
        public bool MarriedToExSpouse { get; set; }

        public virtual ICollection<Children> Children { get; set; }

        public virtual ICollection<Spouse> Spouse { get; set; }

        public virtual ICollection<ExSpouse> ExSpouse { get; set; }

        public virtual ICollection<Employee> Employee { get; set; }

        public virtual ICollection<NotEmployee> NotEmployee { get; set; }

        public virtual ICollection<Company> Company { get; set; }

        public virtual long UserId { get; set; }
    }
}
