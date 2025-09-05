using System;
using System.Linq;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using SelfRep.Authorization;
using SelfRep.Business.Profile.Dto;
using SelfRep.Business.TodoList.Dto;
using SelfRep.Models;

namespace SelfRep.Business.Profile
{
    [AbpAuthorize(PermissionNames.Pages_Profile)]
    public class ProfileAppService : AsyncCrudAppService<ProfileView, ProfileDto, long, PagedProfileResultRequestDto, CreateProfileDto, ProfileDto>, IProfileAppService
    {
        private readonly IRepository<ProfileView, long> _profileRepository;

        public ProfileAppService(IRepository<ProfileView, long> repository) : base(repository)
        {
            _profileRepository = repository;
        }

        public override async Task<ProfileDto> CreateAsync(CreateProfileDto input)
        {
            try
            {
                var profile = new ProfileView();
                this.ObjectMapper.Map(input, profile);

                profile = await _profileRepository.InsertAsync(profile);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                var result = new ProfileDto();
                this.ObjectMapper.Map(profile, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public override async Task DeleteAsync(EntityDto<long> input)
        {
            try
            {
                var profile = await _profileRepository.GetAsync(input.Id);
                await _profileRepository.DeleteAsync(profile);
                await CurrentUnitOfWork.SaveChangesAsync();
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }       

        public override async Task<ProfileDto> UpdateAsync(ProfileDto input)
        {
            try
            {
                var profile = await _profileRepository.GetAsync(input.Id);
                this.ObjectMapper.Map(input, profile);

                await _profileRepository.UpdateAsync(profile);
                await CurrentUnitOfWork.SaveChangesAsync();

                var result = new ProfileDto();
                this.ObjectMapper.Map(profile, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        protected override async Task<ProfileView> GetEntityByIdAsync(long id)
        {
            try
            {
                var profile = await _profileRepository.GetAsync(id);               
                return profile;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        protected override IQueryable<ProfileView> CreateFilteredQuery(PagedProfileResultRequestDto input)
        {
            var keyword = input?.Keyword?.ToLower();
           
            return Repository.GetAll()            
                  .WhereIf(!input.Keyword.IsNullOrWhiteSpace(), x => x.Firstname.ToLower().Contains(keyword)
                  || (x.Lastname.ToLower().Contains(keyword) 
                  || (x.Email.ToLower().Contains(keyword)))
                  );
        }

        protected override IQueryable<ProfileView> ApplySorting(IQueryable<ProfileView> query, PagedProfileResultRequestDto input)
        {
            switch (input.Sorting)
            {
                case "Firstname":
                    return input.Descending ? query.OrderByDescending(x => x.Firstname.ToLower()) : query.OrderBy(x => x.Firstname.ToLower());
                case "Lastname":
                    return input.Descending ? query.OrderByDescending(x => x.Lastname.ToLower()) : query.OrderBy(x => x.Lastname.ToLower());
                case "Email":
                    return input.Descending ? query.OrderByDescending(x => x.Email.ToLower()) : query.OrderBy(x => x.Email.ToLower());
                default:
                    return query.OrderBy(x => x.Firstname);
            }
        }
    }
}
