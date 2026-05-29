// src/SpaceLearning.Application/Features/Progress/Commands/StartSpaceObject/StartSpaceObjectCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using Domain.SpaceObjects;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Progress.Commands.StartSpaceObject;

internal sealed class StartSpaceObjectCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<StartSpaceObjectCommand, Result>
{
    public async Task<Result> Handle(StartSpaceObjectCommand request, CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure(DomainErrors.SpaceObject.NotFound);

        if (!spaceObject.IsPublished)
            return Result.Failure(DomainErrors.SpaceObject.NotPublished);

        var existingProgress = await dbContext.UserProgresses
            .AsNoTracking()
            .FirstOrDefaultAsync(
                up => up.UserId == request.UserId && up.SpaceObjectId == request.SpaceObjectId,
                cancellationToken);

        if (existingProgress is not null)
            return Result.Failure(DomainErrors.SpaceObject.AlreadyStarted);

        var userProgressList = await dbContext.UserProgresses
            .AsNoTracking()
            .Where(up => up.UserId == request.UserId)
            .ToListAsync(cancellationToken);

        if (!spaceObject.IsAccessibleBy([.. userProgressList]))
            return Result.Failure(DomainErrors.SpaceObject.PrerequisiteNotMet);

        var progressResult = UserProgress.Start(Guid.NewGuid(), request.UserId, request.SpaceObjectId);
        if (progressResult.IsFailure)
            return progressResult;

        await dbContext.UserProgresses.AddAsync(progressResult.Value, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
