// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetAdminSpaceObjects/GetAdminSpaceObjectsQuery.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Queries.GetAdminSpaceObjects;

public sealed record GetAdminSpaceObjectsQuery(int Page = 1, int PageSize = 20)
    : IRequest<Result<PagedResult<AdminSpaceObjectDto>>>;
