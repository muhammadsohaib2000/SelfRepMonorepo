using System.IO;

namespace SelfRep.Business.FileStorage.Dto;

public class S3Object
{
    public string Name { get; set; } = null!;
    public MemoryStream InputStream { get; set; } = null!;
    public string BucketName { get; set; } = null!;
}

public class StorageResponseDto
{
    public int StatusCode { get; set; }
    public string Message { get; set; }
    public string Url { get; set; }
}
