// src/SpaceLearning.Domain/SpaceObjects/UserProgress.cs
using Domain.Enums;
using Domain.Primitives;
using Domain.Shared;
using Domain.Errors;

namespace Domain.SpaceObjects;

public sealed class UserProgress : AggregateRoot
{
    private UserProgress() { }

    private UserProgress(Guid id, Guid userId, Guid spaceObjectId) : base(id)
    {
        UserId = userId;
        SpaceObjectId = spaceObjectId;
        Status = ProgressStatus.InProgress;
        StartedAt = DateTime.UtcNow;
        LastAccessedAt = DateTime.UtcNow;
    }

    public Guid UserId { get; private set; }
    public Guid SpaceObjectId { get; private set; }
    public ProgressStatus Status { get; private set; }
    public DateTime StartedAt { get; private set; }
    public DateTime? CompletedAt { get; private set; }
    public DateTime LastAccessedAt { get; private set; }

    public static Result<UserProgress> Start(Guid id, Guid userId, Guid spaceObjectId)
    {
        var progress = new UserProgress(id, userId, spaceObjectId);
        return Result.Success(progress);
    }

    public Result Complete()
    {
        if (Status == ProgressStatus.Completed)
            return Result.Failure(DomainErrors.SpaceObject.AlreadyCompleted);

        Status = ProgressStatus.Completed;
        CompletedAt = DateTime.UtcNow;
        LastAccessedAt = DateTime.UtcNow;
        return Result.Success();
    }

    public void UpdateLastAccess() => LastAccessedAt = DateTime.UtcNow;
}
