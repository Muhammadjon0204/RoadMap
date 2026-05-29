// src/SpaceLearning.WebApi/Extensions/ResultExtensions.cs
using Domain.Shared;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Extensions;

public static class ResultExtensions
{
    public static IActionResult ToActionResult(this Result result)
    {
        if (result.IsSuccess)
            return new NoContentResult();

        return result.Error.Code switch
        {
            var code when code.EndsWith(".NotFound") => new NotFoundObjectResult(ToProblemDetails(result.Error)),
            var code when code.EndsWith(".AlreadyExists") => new ConflictObjectResult(ToProblemDetails(result.Error)),
            "Validation.Failed" => new BadRequestObjectResult(ToProblemDetails(result.Error)),
            _ => new BadRequestObjectResult(ToProblemDetails(result.Error))
        };
    }

    public static IActionResult ToActionResult<T>(this Result<T> result)
    {
        if (result.IsSuccess)
            return new OkObjectResult(result.Value);

        return result.Error.Code switch
        {
            var code when code.EndsWith(".NotFound") => new NotFoundObjectResult(ToProblemDetails(result.Error)),
            var code when code.EndsWith(".AlreadyExists") => new ConflictObjectResult(ToProblemDetails(result.Error)),
            "Validation.Failed" => new BadRequestObjectResult(ToProblemDetails(result.Error)),
            _ => new BadRequestObjectResult(ToProblemDetails(result.Error))
        };
    }

    public static IActionResult ToCreatedResult<T>(this Result<T> result, string routeName, object? routeValues = null)
    {
        if (result.IsSuccess)
            return new CreatedAtRouteResult(routeName, routeValues, result.Value);

        return result.ToActionResult();
    }

    private static ProblemDetails ToProblemDetails(Error error) => new()
    {
        Title = error.Code,
        Detail = error.Message,
        Status = error.Code.EndsWith(".NotFound") ? 404 : 400
    };
}
