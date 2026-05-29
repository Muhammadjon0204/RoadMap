// src/SpaceLearning.Application/Features/Authentication/Commands/Register/RegisterCommand.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.Authentication.Commands.Register;

public sealed record RegisterCommand(
    string Email,
    string Password,
    string FirstName,
    string LastName) : IRequest<Result<RegisterResponse>>;
