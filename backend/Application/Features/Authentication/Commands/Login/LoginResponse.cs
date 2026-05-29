// src/SpaceLearning.Application/Features/Authentication/Commands/Login/LoginResponse.cs
namespace Application.Features.Authentication.Commands.Login;

public sealed record LoginResponse(
    string AccessToken,
    DateTime ExpiresAt,
    Guid UserId,
    string Role);
