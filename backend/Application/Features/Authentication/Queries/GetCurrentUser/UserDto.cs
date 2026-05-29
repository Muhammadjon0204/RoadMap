// src/SpaceLearning.Application/Features/Authentication/Queries/GetCurrentUser/UserDto.cs
namespace Application.Features.Authentication.Queries.GetCurrentUser;

public sealed record UserDto(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    string Role,
    DateTime CreatedAt,
    bool IsActive);
