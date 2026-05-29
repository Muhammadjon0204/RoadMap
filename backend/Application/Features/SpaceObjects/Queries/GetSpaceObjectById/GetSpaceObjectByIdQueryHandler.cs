// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetSpaceObjectById/GetSpaceObjectByIdQueryHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Enums;
using Domain.Errors;
using Domain.Shared;
using Domain.SpaceObjects;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.SpaceObjects.Queries.GetSpaceObjectById;

internal sealed class GetSpaceObjectByIdQueryHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<GetSpaceObjectByIdQuery, Result<SpaceObjectDetailDto>>
{
    public async Task<Result<SpaceObjectDetailDto>> Handle(
        GetSpaceObjectByIdQuery request,
        CancellationToken cancellationToken)
    {
        var spaceObject = await spaceObjectRepository.GetByIdAsync(request.SpaceObjectId, cancellationToken);
        if (spaceObject is null)
            return Result.Failure<SpaceObjectDetailDto>(DomainErrors.SpaceObject.NotFound);

        var userProgressList = await dbContext.UserProgresses
            .AsNoTracking()
            .Where(up => up.UserId == request.UserId)
            .ToListAsync(cancellationToken);

        var status = ComputeStatus(spaceObject, userProgressList);

        var materials = spaceObject.Materials
            .OrderBy(m => m.Order)
            .Select(m => new MaterialDto(
                m.Id,
                m.Title,
                m.ContentType,
                m.Url,
                m.MarkdownContent,
                m.DurationMinutes,
                m.Order))
            .ToList();

        var dto = new SpaceObjectDetailDto(
            spaceObject.Id,
            spaceObject.Title,
            spaceObject.Description,
            spaceObject.Type,
            status,
            spaceObject.PhaseNumber,
            spaceObject.OrderInPhase,
            spaceObject.CoordinateX,
            spaceObject.CoordinateY,
            spaceObject.CoordinateZ,
            spaceObject.IconCode,
            spaceObject.Color,
            spaceObject.GlowColor,
            spaceObject.IsPublished,
            spaceObject.PublishedAt,
            spaceObject.CreatedAt,
            spaceObject.UpdatedAt,
            materials);

        return Result.Success(dto);
    }

    private static SpaceObjectStatus ComputeStatus(SpaceObject so, List<UserProgress> progressList)
    {
        var progress = progressList.FirstOrDefault(up => up.SpaceObjectId == so.Id);

        if (progress is not null)
        {
            return progress.Status == ProgressStatus.Completed
                ? SpaceObjectStatus.Completed
                : SpaceObjectStatus.InProgress;
        }

        if (!so.IsPublished) return SpaceObjectStatus.Locked;
        return so.IsAccessibleBy([.. progressList]) ? SpaceObjectStatus.Available : SpaceObjectStatus.Locked;
    }
}
