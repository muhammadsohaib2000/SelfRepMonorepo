using Abp.Application.Services;
using SelfRep.Business.TodoList.Dto;
namespace SelfRep.Business.TodoList
{
    public interface ITodoTaskAppService : IAsyncCrudAppService<TodoTaskDto, long, PagedTodoTaskResultRequestDto, CreateTodoTaskDto, TodoTaskDto>
    {
        void MarkAsCompleted(long id);
    }
}

