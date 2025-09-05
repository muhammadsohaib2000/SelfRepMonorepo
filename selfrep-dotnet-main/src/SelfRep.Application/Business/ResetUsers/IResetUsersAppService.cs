using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SelfRep.Business.ResetUsers
{
    public interface IResetUsersAppService
    {
        public Task<bool> ResetUsersAsync(string email, ResetOptions options);
    }
}
