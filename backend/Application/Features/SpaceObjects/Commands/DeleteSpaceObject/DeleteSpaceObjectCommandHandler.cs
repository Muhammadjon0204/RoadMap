// src/SpaceLearning.Application/Features/SpaceObjects/Commands/DeleteSpaceObject/DeleteSpaceObjectCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.DeleteSpaceObject;

internal sealed class DeleteSpaceObjectCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<DeleteSpaceObjectCommand, Result>
{
    public async Task<Result> Handle(DeleteSpaceObjectCommand request, CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure(DomainErrors.SpaceObject.NotFound);

        spaceObjectRepository.Remove(spaceObject);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
