using System.Threading.Tasks;
using Abp.Application.Services;
using SelfRep.Business.CouponSubscriptions.Dto;

namespace SelfRep.Business.CouponSubscriptions
{
    public interface ICouponsAppService: IAsyncCrudAppService<CouponsDto, long, PagedCouponsResultRequestDto, CreateCouponDto, CouponsDto>
    {

    }
}
