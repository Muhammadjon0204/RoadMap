// src/SpaceLearning.Application/Abstractions/ICurrentUserService.cs
namespace Application.Abstractions;

public interface ICurrentUserService
{
    Guid UserId { get; }
    string Email { get; }
    bool IsAdmin { get; }
}
