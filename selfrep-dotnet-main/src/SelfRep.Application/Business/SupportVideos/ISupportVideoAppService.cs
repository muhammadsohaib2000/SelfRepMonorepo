using Abp.Application.Services;
using SelfRep.Business.SupportVideos.Dto;

namespace SelfRep.Business.SupportVideos;

public interface ISupportVideoAppService : IAsyncCrudAppService<VideoDto, long, PagedVideoResultRequestDto, CreateVideoDto, VideoDto>
{

}
