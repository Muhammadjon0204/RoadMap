// src/SpaceLearning.Infrastructure/Security/HasPermissionAttribute.cs
using Microsoft.AspNetCore.Authorization;

namespace Infrastructure.Security;

public sealed class HasPermissionAttribute(string permission)
    : AuthorizeAttribute(policy: permission);
