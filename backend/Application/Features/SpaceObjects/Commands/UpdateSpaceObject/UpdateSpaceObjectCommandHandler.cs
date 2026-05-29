// src/SpaceLearning.Application/Features/SpaceObjects/Commands/UpdateSpaceObject/UpdateSpaceObjectCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.UpdateSpaceObject;

internal sealed class UpdateSpaceObjectCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<UpdateSpaceObjectCommand, Result>
{
    public async Task<Result> Handle(UpdateSpaceObjectCommand request, CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure(DomainErrors.SpaceObject.NotFound);

        spaceObject.Update(
            request.Title,
            request.Description,
            request.Type,
            request.PhaseNumber,
            request.OrderInPhase,
            request.CoordinateX,
            request.CoordinateY,
            request.CoordinateZ,
            request.IconCode,
            request.Color,
            request.GlowColor);

        spaceObjectRepository.Update(spaceObject);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
