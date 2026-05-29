// src/SpaceLearning.Application/Features/Progress/Queries/GetUserProgress/GetUserProgressQueryHandler.cs
using Application.Abstractions;
using Domain.Shared;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Progress.Queries.GetUserProgress;

internal sealed class GetUserProgressQueryHandler(IApplicationDbContext dbContext)
    : IRequestHandler<GetUserProgressQuery, Result<List<UserProgressDto>>>
{
    public async Task<Result<List<UserProgressDto>>> Handle(
        GetUserProgressQuery request,
        CancellationToken cancellationToken)
    {
        var progressList = await dbContext.UserProgresses
            .AsNoTracking()
            .Where(up => up.UserId == request.UserId)
            .Join(
                dbContext.SpaceObjects.AsNoTracking(),
                up => up.SpaceObjectId,
                so => so.Id,
                (up, so) => new UserProgressDto(
                    up.Id,
                    up.SpaceObjectId,
                    so.Title,
                    up.Status,
                    up.StartedAt,
                    up.CompletedAt,
                    up.LastAccessedAt))
            .ToListAsync(cancellationToken);

        return Result.Success(progressList);
    }
}
