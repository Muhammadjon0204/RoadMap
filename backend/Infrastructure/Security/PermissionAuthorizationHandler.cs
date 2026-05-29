// src/SpaceLearning.Infrastructure/Security/PermissionAuthorizationHandler.cs
using Microsoft.AspNetCore.Authorization;

namespace Infrastructure.Security;

internal sealed class PermissionAuthorizationHandler
    : AuthorizationHandler<PermissionRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        PermissionRequirement requirement)
    {
        var permissions = context.User
            .Claims
            .Where(c => c.Type == "permissions")
            .Select(c => c.Value)
            .ToHashSet();

        if (permissions.Contains(requirement.Permission))
            context.Succeed(requirement);

        return Task.CompletedTask;
    }
}
