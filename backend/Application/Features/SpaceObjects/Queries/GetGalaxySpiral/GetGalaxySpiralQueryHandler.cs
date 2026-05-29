// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetGalaxySpiral/GetGalaxySpiralQueryHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Enums;
using Domain.Shared;
using Domain.SpaceObjects;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.SpaceObjects.Queries.GetGalaxySpiral;

internal sealed class GetGalaxySpiralQueryHandler(
    ISpaceObjectRepository spaceObjectRepository,
    IApplicationDbContext dbContext)
    : IRequestHandler<GetGalaxySpiralQuery, Result<List<SpaceObjectDto>>>
{
    public async Task<Result<List<SpaceObjectDto>>> Handle(
        GetGalaxySpiralQuery request,
        CancellationToken cancellationToken)
    {
        var spaceObjects = await spaceObjectRepository.GetGalaxySpiralAsync(request.UserId, cancellationToken);

        var userProgressList = await dbContext.UserProgresses
            .AsNoTracking()
            .Where(up => up.UserId == request.UserId)
            .ToListAsync(cancellationToken);

        var dtos = spaceObjects.Select(so =>
        {
            var status = ComputeStatus(so, userProgressList);
            var isAccessible = so.IsAccessibleBy([.. userProgressList]);
            return new SpaceObjectDto(
                so.Id,
                so.Title,
                so.Description,
                so.Type,
                status,
                so.PhaseNumber,
                so.OrderInPhase,
                so.CoordinateX,
                so.CoordinateY,
                so.CoordinateZ,
                so.IconCode,
                so.Color,
                so.GlowColor,
                so.Materials.Count,
                isAccessible,
                so.IsPublished);
        }).ToList();

        return Result.Success(dtos);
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

        var isAccessible = so.IsAccessibleBy([.. progressList]);
        return isAccessible ? SpaceObjectStatus.Available : SpaceObjectStatus.Locked;
    }
}
