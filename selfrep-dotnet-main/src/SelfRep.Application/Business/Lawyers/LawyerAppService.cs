using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using SelfRep.Authorization;
using SelfRep.Business.Lawyers.Dto;


namespace SelfRep.Business.Lawyers
{
    [AbpAuthorize(PermissionNames.Pages_ManagementLawyers)]
    public class LawyerAppService : AsyncCrudAppService<SelfRep.Models.Lawyers.Lawyer, LawyerDto, long, PagedLawyerResultRequestDto, LawyerDto, LawyerDto>, ILawyerAppService
    {
        public LawyerAppService(IRepository<SelfRep.Models.Lawyers.Lawyer, long> repository) : base(repository) { 

        }

        protected override IQueryable<SelfRep.Models.Lawyers.Lawyer> CreateFilteredQuery(PagedLawyerResultRequestDto input)
        {
            var keyword = input?.Keyword?.ToLower();

            return Repository.GetAll().WhereIf(!input.Keyword.IsNullOrWhiteSpace(), 
                x => x.Name.ToLower().Contains(keyword) ||
                x.FirmName.ToLower().Contains(keyword) ||
                x.Address.ToLower().Contains(keyword) ||
                x.PhoneNumber.ToLower().Contains(keyword) ||
                x.EmailAddress.ToLower().Contains(keyword) ||
                x.Website.ToLower().Contains(keyword) ||
                x.State.ToLower().Contains(keyword) ||
                x.Country.ToLower().Contains(keyword) || 
                x.Profession.ToLower().Contains(keyword)
            );
        }

        protected override IQueryable<SelfRep.Models.Lawyers.Lawyer> ApplySorting(IQueryable<SelfRep.Models.Lawyers.Lawyer> query, PagedLawyerResultRequestDto input)
        {
            return input.Sorting switch
            {
                "LawyerName" => input.Descending ? query.OrderByDescending(x => x.Name.ToLower()) : query.OrderBy(x => x.Name.ToLower()),
                "LawyerFirmName" => input.Descending ? query.OrderByDescending(x => x.FirmName.ToLower()) : query.OrderBy(x => x.FirmName.ToLower()),
                "LawyerAddress" => input.Descending ? query.OrderByDescending(x => x.Address.ToLower()) : query.OrderBy(x => x.Address.ToLower()),
                "LawyerPhoneNumber" => input.Descending ? query.OrderByDescending(x => x.PhoneNumber.ToLower()) : query.OrderBy(x => x.PhoneNumber.ToLower()),
                "LawyerEmailAddress" => input.Descending ? query.OrderByDescending(x => x.EmailAddress.ToLower()) : query.OrderBy(x => x.EmailAddress.ToLower()),
                "LawyerWebsite" => input.Descending ? query.OrderByDescending(x => x.Website.ToLower()) : query.OrderBy(x => x.Website.ToLower()),
                "LawyersState" => input.Descending ? query.OrderByDescending(x => x.State.ToLower()) : query.OrderBy(x => x.State.ToLower()),
                "LawyersCountry" => input.Descending ? query.OrderByDescending(x => x.Country.ToLower()) : query.OrderBy(x => x.Country.ToLower()),
                "LawyersProfession" => input.Descending ? query.OrderByDescending(x => x.Profession.ToLower()) : query.OrderBy(x => x.Profession.ToLower()),
                _ => query.OrderBy(x => x.Name)
            };
        }

        public override Task<LawyerDto> CreateAsync(LawyerDto input)
        {
            CheckCreatePermission();
            input.UserId = (long) AbpSession.UserId;
            input.TenantId = AbpSession.TenantId;
            return base.CreateAsync(input);
        }

        public override Task<LawyerDto> UpdateAsync(LawyerDto input)
        {
            CheckUpdatePermission();
            input.UserId = (long)AbpSession.UserId;
            input.TenantId = AbpSession.TenantId;
            return base.UpdateAsync(input);
        }

        [AbpAllowAnonymous]
        public override Task<PagedResultDto<LawyerDto>> GetAllAsync(PagedLawyerResultRequestDto input)
        {
            var result = base.GetAllAsync(input).Result;

            if (string.IsNullOrEmpty(input.Country) && string.IsNullOrEmpty(input.State) && string.IsNullOrEmpty(input.Profession))
            {
                return Task.FromResult(result);
            }

            IEnumerable<LawyerDto> newResult = result.Items;

            if (!string.IsNullOrEmpty(input.Country)) 
            {
                newResult = newResult.Where(x => x.Country == input.Country);
            }

            if (!string.IsNullOrEmpty(input.State))
            {
                newResult = newResult.Where(x => x.State == input.State);
            }

            if (!string.IsNullOrEmpty(input.Profession))
            {
                newResult = newResult.Where(x => x.Profession == input.Profession);
            }

            return Task.FromResult(new PagedResultDto<LawyerDto>(newResult.Count(), newResult.ToList()));
        }
    }
}
