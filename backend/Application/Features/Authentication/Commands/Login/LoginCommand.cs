// src/SpaceLearning.Application/Features/Authentication/Commands/Login/LoginCommand.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.Authentication.Commands.Login;

public sealed record LoginCommand(string Email, string Password) : IRequest<Result<LoginResponse>>;
