// src/SpaceLearning.WebApi/Controllers/ProgressController.cs
using Application.Abstractions;
using Application.Features.Progress.Commands.CompleteSpaceObject;
using Application.Features.Progress.Commands.StartSpaceObject;
using Application.Features.Progress.Queries.GetUserProgress;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Extensions;

namespace WebApi.Controllers;

[ApiController]
[Route("api/progress")]
[Authorize]
public sealed class ProgressController(ISender sender, ICurrentUserService currentUserService) : ControllerBase
{
    [HttpPost("start/{objectId:guid}")]
    public async Task<IActionResult> Start(Guid objectId, CancellationToken ct)
    {
        var command = new StartSpaceObjectCommand(currentUserService.UserId, objectId);
        var result = await sender.Send(command, ct);
        return result.ToActionResult();
    }

    [HttpPost("complete/{objectId:guid}")]
    public async Task<IActionResult> Complete(Guid objectId, CancellationToken ct)
    {
        var command = new CompleteSpaceObjectCommand(currentUserService.UserId, objectId);
        var result = await sender.Send(command, ct);
        return result.ToActionResult();
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyProgress(CancellationToken ct)
    {
        var query = new GetUserProgressQuery(currentUserService.UserId);
        var result = await sender.Send(query, ct);
        return result.ToActionResult();
    }
}
