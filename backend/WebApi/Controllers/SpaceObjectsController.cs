// src/SpaceLearning.WebApi/Controllers/SpaceObjectsController.cs
using Application.Abstractions;
using Application.Common.Constants;
using Application.Features.SpaceObjects.Commands.AddMaterial;
using Application.Features.SpaceObjects.Commands.CreateSpaceObject;
using Application.Features.SpaceObjects.Commands.DeleteSpaceObject;
using Application.Features.SpaceObjects.Commands.PublishSpaceObject;
using Application.Features.SpaceObjects.Commands.UpdateSpaceObject;
using Application.Features.SpaceObjects.Queries.GetAdminSpaceObjects;
using Application.Features.SpaceObjects.Queries.GetGalaxySpiral;
using Application.Features.SpaceObjects.Queries.GetSpaceObjectById;
using Infrastructure.Security;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Extensions;

namespace WebApi.Controllers;

[ApiController]
[Route("api/space-objects")]
public sealed class SpaceObjectsController(ISender sender, ICurrentUserService currentUserService) : ControllerBase
{
    [HttpGet("spiral")]
    [Authorize]
    public async Task<IActionResult> GetGalaxySpiral(CancellationToken ct)
    {
        var query = new GetGalaxySpiralQuery(currentUserService.UserId);
        var result = await sender.Send(query, ct);
        return result.ToActionResult();
    }

    [HttpGet("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var query = new GetSpaceObjectByIdQuery(id, currentUserService.UserId);
        var result = await sender.Send(query, ct);
        return result.ToActionResult();
    }

    [HttpGet("admin")]
    [HasPermission(Permissions.ViewContent)]
    public async Task<IActionResult> GetAdminList([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
    {
        var query = new GetAdminSpaceObjectsQuery(page, pageSize);
        var result = await sender.Send(query, ct);
        return result.ToActionResult();
    }

    [HttpPost]
    [HasPermission(Permissions.ManageContent)]
    public async Task<IActionResult> Create([FromBody] CreateSpaceObjectCommand command, CancellationToken ct)
    {
        var result = await sender.Send(command, ct);
        return result.ToActionResult();
    }

    [HttpPut("{id:guid}")]
    [HasPermission(Permissions.ManageContent)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSpaceObjectRequest request, CancellationToken ct)
    {
        var command = new UpdateSpaceObjectCommand(
            id,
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
        var result = await sender.Send(command, ct);
        return result.ToActionResult();
    }

    [HttpDelete("{id:guid}")]
    [HasPermission(Permissions.ManageContent)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var result = await sender.Send(new DeleteSpaceObjectCommand(id), ct);
        return result.ToActionResult();
    }

    [HttpPost("{id:guid}/publish")]
    [HasPermission(Permissions.PublishContent)]
    public async Task<IActionResult> Publish(Guid id, CancellationToken ct)
    {
        var result = await sender.Send(new PublishSpaceObjectCommand(id), ct);
        return result.ToActionResult();
    }

    [HttpPost("{id:guid}/materials")]
    [HasPermission(Permissions.ManageContent)]
    public async Task<IActionResult> AddMaterial(Guid id, [FromBody] AddMaterialCommand command, CancellationToken ct)
    {
        var actualCommand = command with { SpaceObjectId = id };
        var result = await sender.Send(actualCommand, ct);
        return result.ToActionResult();
    }
}

public sealed record UpdateSpaceObjectRequest(
    string Title,
    string Description,
    Domain.Enums.SpaceObjectType Type,
    int PhaseNumber,
    int OrderInPhase,
    double CoordinateX,
    double CoordinateY,
    double CoordinateZ,
    string IconCode,
    string Color,
    string GlowColor);
