using System;
using System.IO;
using System.Threading.Tasks;
using Amazon.S3;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using SelfRep.Business.FileStorage.Dto;
using SelfRep.Business.FileStorage.Service;

namespace SelfRep.Business.FileStorage;

public class FileStorageAppService : SelfRepAppServiceBase, IFileStorageAppService
{
    private readonly IStorageService _storage;
    private readonly IConfiguration _configuration;
    public string baseURL;

    public FileStorageAppService(
        IStorageService storage,
        IConfiguration configuration)
    {
        _storage = storage;
        _configuration = configuration;
        baseURL = _configuration.GetValue<string>("App:ServerRootAddress");
    }

    [DisableRequestSizeLimit]
    public async Task<StorageResponseDto> UploadAsync(IFormFile file)
    {
        // Process file
        await using var memoryStream = new MemoryStream();
        await file.CopyToAsync(memoryStream);

        var fileExt = Path.GetExtension(file.FileName);
        var docName = $"{Guid.NewGuid()}{fileExt}";
        // call server
        var response = new StorageResponseDto();
        try
        {
            response = await _storage.UploadAsync(memoryStream,docName);
        }
        catch (AmazonS3Exception s3Ex)
        {
            response.StatusCode = (int)s3Ex.StatusCode;
            response.Message = s3Ex.Message;
        }
        catch (Exception ex)
        {
            response.StatusCode = 500;
            response.Message = ex.Message;
        }

        return response;
    }

    public async Task DeleteAsync(string fileName)
    {
        try
        {
            await _storage.DeleteAsync(fileName);
        }
        catch (AmazonS3Exception ex)
        {
            Console.WriteLine($"Error deleting file. Message:'{ex.Message}'.");
        }
    }

    public string GetFile(string fileName)
    {
        try
        {
            var url = _storage.GetFileUrl(fileName);
            return url;
        }
        catch (AmazonS3Exception ex)
        {
            Console.WriteLine($"Error getting {fileName} URL: {ex.Message}");
            return null;
        }
    }
}
