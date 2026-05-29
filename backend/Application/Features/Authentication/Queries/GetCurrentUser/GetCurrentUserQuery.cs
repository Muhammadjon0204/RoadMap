// src/SpaceLearning.Application/Features/Authentication/Queries/GetCurrentUser/GetCurrentUserQuery.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.Authentication.Queries.GetCurrentUser;

public sealed record GetCurrentUserQuery(Guid UserId) : IRequest<Result<UserDto>>;
