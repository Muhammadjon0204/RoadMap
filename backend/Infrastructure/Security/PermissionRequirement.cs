// src/SpaceLearning.Infrastructure/Security/PermissionRequirement.cs
using Microsoft.AspNetCore.Authorization;

namespace Infrastructure.Security;

public sealed class PermissionRequirement(string permission) : IAuthorizationRequirement
{
    public string Permission { get; } = permission;
}
