// src/SpaceLearning.Application/Features/SpaceObjects/Commands/PublishSpaceObject/PublishSpaceObjectCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.PublishSpaceObject;

internal sealed class PublishSpaceObjectCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<PublishSpaceObjectCommand, Result>
{
    public async Task<Result> Handle(PublishSpaceObjectCommand request, CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure(DomainErrors.SpaceObject.NotFound);

        var publishResult = spaceObject.Publish();
        if (publishResult.IsFailure)
            return publishResult;

        spaceObjectRepository.Update(spaceObject);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
