using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Microsoft.Extensions.Configuration;
using SelfRep.Business.FileStorage.Service;
using SelfRep.Business.SupportVideos.Dto;
using SelfRep.Models.SupportVideo;

namespace SelfRep.Business.SupportVideos;

public class SupportVideoAppService : AsyncCrudAppService<SupportVideo, VideoDto, long, PagedVideoResultRequestDto, CreateVideoDto, VideoDto>, ISupportVideoAppService
{
    private readonly IRepository<SupportVideo, long> _videoRepository;
    private readonly IStorageService _storage;
    private readonly IConfiguration _configuration;
    public string baseURL;

    public SupportVideoAppService(
        IRepository<SupportVideo, long> repository,
        IStorageService storage,
        IConfiguration configuration) : base(repository)
    {
        _videoRepository = repository;
        _configuration = configuration;
        _storage = storage;
        baseURL = _configuration.GetValue<string>("App:ServerRootAddress");
    }

    public override async Task<VideoDto> CreateAsync(CreateVideoDto input)
    {
        try
        {
            var video = new SupportVideo();
            this.ObjectMapper.Map(input, video);
            video.UploadedDate = DateTime.UtcNow;
            video = await _videoRepository.InsertAsync(video);
            await this.CurrentUnitOfWork.SaveChangesAsync();

            var result = new VideoDto();
            this.ObjectMapper.Map(video, result);

            await this.HandleUniqueLandingPageVideo(video);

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
            var video = await _videoRepository.GetAsync(input.Id);
            await _videoRepository.DeleteAsync(video);
            await this.CurrentUnitOfWork.SaveChangesAsync();
            // await _storage.DeleteAsync(video.Url);
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            throw;
        }
    }

    public override async Task<VideoDto> UpdateAsync(VideoDto input)
    {
        try
        {
            var video = await _videoRepository.GetAsync(input.Id);
            this.ObjectMapper.Map(input, video);
            video.UploadedDate = DateTime.UtcNow;
            await _videoRepository.UpdateAsync(video);
            await this.CurrentUnitOfWork.SaveChangesAsync();

            var result = new VideoDto();
            this.ObjectMapper.Map(video, result);
            await this.HandleUniqueLandingPageVideo(video);
            return result;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            throw;
        }
    }

    protected override async Task<SupportVideo> GetEntityByIdAsync(long id)
    {
        try
        {
            var video = await _videoRepository.GetAsync(id);
            return video;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            throw;
        }
    }

    protected override IQueryable<SupportVideo> CreateFilteredQuery(PagedVideoResultRequestDto input)
    {
        var keyword = input?.Keyword?.ToLower();

        return Repository.GetAll() 
              .WhereIf(!input.Keyword.IsNullOrWhiteSpace(), x => x.Name.ToLower().Contains(keyword)
              || (x.Description.ToLower().Contains(keyword)))
              .WhereIf(input.IsLandingPageVideo.HasValue, x => x.LandingPageVideo == input.IsLandingPageVideo);
    }

    protected override IQueryable<SupportVideo> ApplySorting(IQueryable<SupportVideo> query, PagedVideoResultRequestDto input)
    {
        return input.Sorting switch
        {
            "Name" => input.Descending ? query.OrderByDescending(x => x.Name.ToLower()) : query.OrderBy(x => x.Name.ToLower()),
            "Description" => input.Descending ? query.OrderByDescending(x => x.Description.ToLower()) : query.OrderBy(x => x.Description.ToLower()),
            "UploadedDate" => input.Descending ? query.OrderByDescending(x => x.UploadedDate) : query.OrderBy(x => x.UploadedDate),
            "Url" => input.Descending ? query.OrderByDescending(x => x.Url) : query.OrderBy(x => x.Url),
            "IsLandingPageVideoShort" => input.Descending ? query.OrderByDescending(x => x.LandingPageVideo) : query.OrderBy(x => x.LandingPageVideo),
            _ => query.OrderBy(x => x.Name),
        };
    }

    public async Task<IEnumerable<VideoDto>> GetAllWithUrl()
    {
        try
        {
            var videosDto = new List<VideoDto>();
            var videos = await _videoRepository.GetAllListAsync();
            this.ObjectMapper.Map(videos, videosDto);
            /*foreach(var v in videosDto)
            {
                v.Url = _storage.GetFileUrl(v.Url);
            }*/
            return videosDto;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            throw;
        }
    }

    private async Task HandleUniqueLandingPageVideo(SupportVideo videoForLandingPage)
    {
        if (videoForLandingPage == null)
        {
            return;
        }

        if (videoForLandingPage.LandingPageVideo == false)
        {
            return; 
        }

        var videos = await Repository.GetAllListAsync();

        for (var i = 0; i < videos.Count; i++)
        {
            var currentVideo = videos.ElementAt(i);
            if (currentVideo.Id != videoForLandingPage.Id)
            {
                if (currentVideo != null && currentVideo.LandingPageVideo == true)
                {
                    currentVideo.LandingPageVideo = false;
                    currentVideo = await Repository.UpdateAsync(currentVideo);
                    await this.CurrentUnitOfWork.SaveChangesAsync();
                }
            }
        }
    }
}
