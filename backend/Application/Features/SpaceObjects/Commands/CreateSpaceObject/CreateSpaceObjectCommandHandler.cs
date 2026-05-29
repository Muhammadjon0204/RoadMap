// src/SpaceLearning.Application/Features/SpaceObjects/Commands/CreateSpaceObject/CreateSpaceObjectCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Shared;
using Domain.SpaceObjects;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.CreateSpaceObject;

internal sealed class CreateSpaceObjectCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<CreateSpaceObjectCommand, Result<CreateSpaceObjectResponse>>
{
    public async Task<Result<CreateSpaceObjectResponse>> Handle(
        CreateSpaceObjectCommand request,
        CancellationToken cancellationToken)
    {
        var result = SpaceObject.Create(
            Guid.NewGuid(),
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

        if (result.IsFailure)
            return Result.Failure<CreateSpaceObjectResponse>(result.Error);

        await spaceObjectRepository.AddAsync(result.Value, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new CreateSpaceObjectResponse(
            result.Value.Id,
            result.Value.Title,
            result.Value.Type,
            result.Value.PhaseNumber,
            result.Value.OrderInPhase));
    }
}
