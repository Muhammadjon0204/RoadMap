// src/SpaceLearning.Application/Features/Progress/Queries/GetUserProgress/GetUserProgressQuery.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.Progress.Queries.GetUserProgress;

public sealed record GetUserProgressQuery(Guid UserId) : IRequest<Result<List<UserProgressDto>>>;
