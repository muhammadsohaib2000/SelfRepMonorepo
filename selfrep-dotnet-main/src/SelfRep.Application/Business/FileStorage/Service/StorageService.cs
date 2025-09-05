using System;
using System.IO;
using System.Threading.Tasks;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using Amazon.S3.Transfer;
using Microsoft.Extensions.Configuration;
using SelfRep.Business.FileStorage.Dto;

namespace SelfRep.Business.FileStorage.Service;

public class S3StorageService : IStorageService
{
    private readonly IConfiguration _configuration;
    public string baseURL;
    private readonly string _bucketName;
    private readonly IAmazonS3 _client;

    public S3StorageService(IConfiguration configuration)
    {
        _configuration = configuration;
        baseURL = _configuration.GetValue<string>("App:ServerRootAddress");
        var accessKey = _configuration["AwsConfiguration:AWSAccessKey"];
        var secretKey = _configuration["AwsConfiguration:AWSSecretKey"];
        _bucketName = _configuration["AwsConfiguration:S3BucketName"];
        // creating client
        var credentials = new BasicAWSCredentials(accessKey, secretKey);
        var config = new AmazonS3Config()
        {
            RegionEndpoint = Amazon.RegionEndpoint.USEast1
        };
        _client = new AmazonS3Client(credentials, config);
        // ...
    }

    public async Task<StorageResponseDto> UploadAsync(Stream stream, string fileName)
    {
        var response = new StorageResponseDto();
        try
        {
            var uploadRequest = new TransferUtilityUploadRequest()
            {
                InputStream = stream,
                Key = fileName,
                BucketName = _bucketName,
                CannedACL = S3CannedACL.NoACL
            };
            // initialise the transfer/upload tools
            var transferUtility = new TransferUtility(_client);

            // initiate the file upload
            await transferUtility.UploadAsync(uploadRequest);

            response.StatusCode = 200;
            response.Message = $"{fileName} has been uploaded sucessfully";
            response.Url = fileName;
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
            var deleteObjectRequest = new DeleteObjectRequest
            {
                BucketName = _bucketName,
                Key = fileName,
            };

            Console.WriteLine($"Deleting object: {fileName}");
            await _client.DeleteObjectAsync(deleteObjectRequest);
            Console.WriteLine($"Object: {fileName} deleted from {_bucketName}.");
        }
        catch (AmazonS3Exception ex)
        {
            Console.WriteLine($"Error encountered on server. Message:'{ex.Message}' when deleting an object.");
        }
    }

    public string GetFileUrl(string fileName)
    {
        try
        {
            var url = this.GeneratePresignedURL(fileName, 24);
            return url;
        }
        catch (AmazonS3Exception ex)
        {
            Console.WriteLine($"Error getting {fileName}: {ex.Message}");
            return null;
        }
    }

    /// <summary>
    /// Generate a presigned URL that can be used to access the file named
    /// in the objectKey parameter for the amount of time specified in the
    /// duration parameter.
    /// </summary>
    /// <param name="fileName">The name of the object to access with the
    /// presigned URL.</param>
    /// <param name="duration">The length of time for which the presigned
    /// URL will be valid.</param>
    /// <returns>A string representing the generated presigned URL.</returns>
    private string GeneratePresignedURL(string fileName, double duration)
    {
        string urlString = string.Empty;
        try
        {
            var request = new GetPreSignedUrlRequest()
            {
                BucketName = _bucketName,
                Key = fileName,
                Expires = DateTime.UtcNow.AddHours(duration),
            };
            urlString = _client.GetPreSignedURL(request);
        }
        catch (AmazonS3Exception ex)
        {
            Console.WriteLine($"Error:'{ex.Message}'");
        }
        return urlString;
    }
}
