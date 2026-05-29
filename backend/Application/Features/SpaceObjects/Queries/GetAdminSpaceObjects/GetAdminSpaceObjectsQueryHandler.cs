// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetAdminSpaceObjects/GetAdminSpaceObjectsQueryHandler.cs
using Application.Abstractions.Repositories;
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Queries.GetAdminSpaceObjects;

internal sealed class GetAdminSpaceObjectsQueryHandler(ISpaceObjectRepository spaceObjectRepository)
    : IRequestHandler<GetAdminSpaceObjectsQuery, Result<PagedResult<AdminSpaceObjectDto>>>
{
    public async Task<Result<PagedResult<AdminSpaceObjectDto>>> Handle(
        GetAdminSpaceObjectsQuery request,
        CancellationToken cancellationToken)
    {
        var totalCount = await spaceObjectRepository.CountAsync(cancellationToken);
        var spaceObjects = await spaceObjectRepository.GetAllAsync(request.Page, request.PageSize, cancellationToken);

        var items = spaceObjects.Select(so => new AdminSpaceObjectDto(
            so.Id,
            so.Title,
            so.Description,
            so.Type,
            so.PhaseNumber,
            so.OrderInPhase,
            so.IsPublished,
            so.PublishedAt,
            so.CreatedAt,
            so.Materials.Count,
            so.Prerequisites.Count)).ToList();

        var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);
        var result = new PagedResult<AdminSpaceObjectDto>(items, totalCount, request.Page, request.PageSize, totalPages);

        return Result.Success(result);
    }
}
