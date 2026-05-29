// src/SpaceLearning.Application/Abstractions/IJwtProvider.cs
using Domain.Users;

namespace Application.Abstractions;

public interface IJwtProvider
{
    string Generate(User user, IEnumerable<string> permissions);
}
