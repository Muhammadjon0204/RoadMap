// src/SpaceLearning.Application/Features/Progress/Queries/GetUserProgress/UserProgressDto.cs
using Domain.Enums;

namespace Application.Features.Progress.Queries.GetUserProgress;

public sealed record UserProgressDto(
    Guid Id,
    Guid SpaceObjectId,
    string SpaceObjectTitle,
    ProgressStatus Status,
    DateTime StartedAt,
    DateTime? CompletedAt,
    DateTime LastAccessedAt);
