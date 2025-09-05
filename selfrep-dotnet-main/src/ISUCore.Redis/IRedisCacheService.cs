using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Redis;

namespace SelfRep.Redis
{
    public interface IRedisCacheService
    {
        Task<T> GetCacheAsync<T>(KeyParameters parameters);
        Task SetCacheAsync<T>(KeyParameters parameters, T value, TimeSpan expiration);
        Task RemoveCacheAsync(KeyParameters parameters);
        Task<List<string>> ClearCacheForEntityAsync(string tableName);
    }
}
