using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using SelfRep.Redis;
using StackExchange.Redis;

namespace SelfRep.Redis
{
    public class RedisCacheService : IRedisCacheService
    {
        private readonly IDatabase _database;

        public RedisCacheService(IConfiguration configuration)
        {            
            var redis = ConnectionMultiplexer.Connect(configuration["ConnectionStrings:Redis"]);
            _database = redis.GetDatabase();
        }

        public async Task SetCacheAsync<T>(KeyParameters parameters, T value, TimeSpan expiration)
        { 
            var key = GenerateCacheKey(parameters);
            var json = JsonSerializer.Serialize(value);
            await _database.StringSetAsync(key, json, expiration);

            //var trackingKey = $"{parameters.TableName}_CacheKeys";
           // await _database.ListLeftPushAsync(trackingKey, key);

        }

        public async Task<T?> GetCacheAsync<T>(KeyParameters parameters)
        {
            var key = GenerateCacheKey(parameters);
            var value = await _database.StringGetAsync(key);
            var result = value.HasValue ? JsonSerializer.Deserialize<T>(value) : default;
            return result;
        }

        public async Task RemoveCacheAsync(KeyParameters parameters)
        {
            var key = GenerateCacheKey(parameters);
            await _database.KeyDeleteAsync(key);
        }

        private string GenerateCacheKey(KeyParameters parameters)
        {
            var key = parameters.TableName;
            // Concatenar los filtros en un string
            foreach (var item in parameters.OtherParams)
            {
                key = key + "_" + item;
            }           

            // Generar un hash MD5 para obtener una clave única y breve
            using (var md5 = MD5.Create())
            {
                byte[] hashBytes = md5.ComputeHash(Encoding.UTF8.GetBytes(key));
                return Convert.ToBase64String(hashBytes);
            }
        }

        public async Task<List<string>> ClearCacheForEntityAsync(string tableName)
        {
            var trackingKey = $"{tableName}_CacheKeys";

            var keys = await _database.ListRangeAsync(trackingKey, 0, -1);
            var values = new List<string>();

            foreach (var key in keys)
            {
                var value = await _database.StringGetAsync(key.ToString());

                if (value.HasValue)
                {
                    values.Add(value.ToString().Trim('"'));
                }

                await _database.KeyDeleteAsync(key.ToString());
            }

            await _database.KeyDeleteAsync(trackingKey);

            return values;

        }
    }

    public class T
    {

    }

    public class KeyParameters 
    {
        public string TableName { get; set; }       
        public List<string> OtherParams { get; set; } 
       
    }
}
