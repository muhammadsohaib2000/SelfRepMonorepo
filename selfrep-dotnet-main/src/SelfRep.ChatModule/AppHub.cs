using Abp.Dependency;
using Abp.Runtime.Session;
using Castle.Core.Logging;
using Microsoft.AspNetCore.SignalR;
using SelfRep.ChatModule.Models;
using Abp.Runtime.Security;
using SelfRep.ChatModule.Application;
using Abp.Domain.Repositories;
using SelfRep.ChatModule.Dtos;
using Abp.Domain.Uow;
using Abp.Application.Services;
using Abp.EntityFrameworkCore;
using Abp.Zero.EntityFrameworkCore;
using Abp;
using Microsoft.AspNetCore.Identity;

namespace SelfRep.ChatModule
{    
    public class AppHub : Hub, ITransientDependency
    {
        // method names
        private const string GET_MESSAGE = "getMessage";
        private const string GET_MESSAGE_GROUP = "getMessageToGroup";       
        private const string JOIN_GROUP = "joinToGroup";
        private const string LEFT_GROUP = "leftGroup";
        private const string GET_USER_LIST = "getUserList";

        // user connections
        public Dictionary<string, string> Connection;
        public IAbpSession AbpSession { get; set; }
        public ILogger Logger { get; set; }

       // private UserManager _userManager;

        public static HashSet<string> ConnectedIds = new HashSet<string>();
        public static List<ConnectedUsers> connectedUsers = new List<ConnectedUsers>() {};

        private readonly ConnectedUsersAppService _connectedUserAppService;
        private readonly IUnitOfWorkManager _unitOfWorkManager;

        public AppHub()
        {
            Connection = new Dictionary<string, string>();
            AbpSession = NullAbpSession.Instance;            
        }

        public class messageData { 
            public string Message { get; set; }
            public string? Group { get; set; }
            public string UserName { get; set; }
            public DateTime dateTime { get; set; }
            public string ToUser { get; set; }
            public string UserId { get; set; }
        }
               

        public async Task SendMessage(messageData message)
        {
            if (message.ToUser?.Length > 0)
            {
                await Clients.User(Context.ConnectionId).SendAsync("getMessageToUser", message );
                await Clients.Client(Context.ConnectionId).SendAsync("getMessageToUser", message);                                
            }
            else
            {
                await Clients.All.SendAsync("getMessage", message);               
            }

            if (message.Group?.Length > 0)
            {
                await Clients.Group(message.Group).SendAsync(GET_MESSAGE_GROUP, message);
            }
            await Clients.All.SendAsync("getMessage", message);
        }
       

        public async Task SendMessageToGroup(string userName, string message, string groupName)
        {
            await Clients.Group(groupName).SendAsync(GET_MESSAGE_GROUP, message);
        }

        public async Task JoinGroup(string groupName, string userName)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
            await Clients.Group(groupName).SendAsync(JOIN_GROUP, $"{userName} entró al canal");
        }

        public async Task LeaveGroup(string groupName, string userName)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
            await Clients.Group(groupName).SendAsync(LEFT_GROUP, $"{userName} salió del canal");
        }

        public async Task GetUsersList()
        {
            //await Clients.All.SendAsync(GET_USER_LIST, ConnectedIds);
            await Clients.All.SendAsync(GET_USER_LIST, connectedUsers);
        }
                
        public override async Task<Task> OnConnectedAsync()
        {            
            Logger.Debug("A client connected to MyChatHub: " + Context.ConnectionId);

            var tempUser = new ConnectedUsers();
            tempUser.ConnectionId = Context.ConnectionId;
            tempUser.UserId = Context.User.Identity.GetUserId();
            tempUser.Name = Context.User.Identity.Name;

            if (tempUser.UserId > 0)
            {                
                try
                {
                    if (connectedUsers.Where(c => c.UserId == tempUser.UserId).Count() == 0)
                    {
                        connectedUsers.Add(tempUser);                    
                    }
                    else
                    {
                        connectedUsers.FirstOrDefault(c => c.UserId == tempUser.UserId).Id = tempUser.Id;
                           
                    }
                    
                }
                catch (Exception)
                {
                    throw;
                }

                _ = GetUsersList();
            }   

            return base.OnConnectedAsync();
        }

        /*public async Task<Task> OnDisconnectedAsync(SystemException stopCalled)
        {            

            Logger.Debug("A client disconnected from MyChatHub: " + Context.ConnectionId);
            return base.OnDisconnectedAsync(stopCalled);
        }*/

        public System.Threading.Tasks.Task OnDisconnectedAsync(SystemException stopCalled)
        {
            return base.OnDisconnectedAsync(stopCalled);
        }
    }
}
