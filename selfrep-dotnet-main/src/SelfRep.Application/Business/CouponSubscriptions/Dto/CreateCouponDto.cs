using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.AutoMapper;
using SelfRep.Models;
using SelfRep.Models.CouponSubscriptions;

namespace SelfRep.Business.CouponSubscriptions.Dto
{
    [AutoMapFrom(typeof(Coupons))]
    [AutoMapTo(typeof(Coupons))]
    public class CreateCouponDto
    {
        [Required]
        public string Name { get; set; }
        [Required]
        public int Discount { get; set; }
        public DateTime Created { get; set; } = DateTime.Now;
        public DateTime Expire { get; set; } = DateTime.Now.AddDays(7);
        public bool Active { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public long? UserId { get; set; }
    }
}
