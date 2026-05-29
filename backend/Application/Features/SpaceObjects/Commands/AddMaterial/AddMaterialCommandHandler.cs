// src/SpaceLearning.Application/Features/SpaceObjects/Commands/AddMaterial/AddMaterialCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using Domain.SpaceObjects;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.AddMaterial;

internal sealed class AddMaterialCommandHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<AddMaterialCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(AddMaterialCommand request, CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure<Guid>(DomainErrors.SpaceObject.NotFound);

        var materialId = Guid.NewGuid();
        var material = new Material(
            materialId,
            request.SpaceObjectId,
            request.Title,
            request.ContentType,
            request.Url,
            request.MarkdownContent,
            request.DurationMinutes,
            request.Order);

        spaceObject.AddMaterial(material);
        spaceObjectRepository.Update(spaceObject);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(materialId);
    }
}
