// src/SpaceLearning.Application/Features/Authentication/Commands/Register/RegisterResponse.cs
namespace Application.Features.Authentication.Commands.Register;

public sealed record RegisterResponse(Guid UserId, string Email, string FirstName, string LastName);
