// src/SpaceLearning.Application/Features/Progress/Commands/CompleteSpaceObject/CompleteSpaceObjectCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Progress.Commands.CompleteSpaceObject;

internal sealed class CompleteSpaceObjectCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<CompleteSpaceObjectCommand, Result>
{
    public async Task<Result> Handle(CompleteSpaceObjectCommand request, CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure(DomainErrors.SpaceObject.NotFound);

        var progress = await dbContext.UserProgresses
            .FirstOrDefaultAsync(
                up => up.UserId == request.UserId && up.SpaceObjectId == request.SpaceObjectId,
                cancellationToken);

        if (progress is null)
            return Result.Failure(DomainErrors.SpaceObject.NotFound);

        var completeResult = progress.Complete();
        if (completeResult.IsFailure)
            return completeResult;

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
