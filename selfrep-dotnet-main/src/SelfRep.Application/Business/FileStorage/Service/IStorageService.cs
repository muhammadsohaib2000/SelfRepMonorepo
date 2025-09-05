using System.IO;
using System.Threading.Tasks;
using SelfRep.Business.FileStorage.Dto;

namespace SelfRep.Business.FileStorage.Service;

public interface IStorageService
{
    Task<StorageResponseDto> UploadAsync(Stream stream, string fileName);
    Task DeleteAsync(string fileName);
    string GetFileUrl(string fileName);
}
