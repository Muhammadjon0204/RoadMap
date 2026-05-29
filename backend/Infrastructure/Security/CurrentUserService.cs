// src/SpaceLearning.Infrastructure/Security/CurrentUserService.cs
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Application.Abstractions;
using Application.Common.Constants;
using Microsoft.AspNetCore.Http;

namespace Infrastructure.Security;

internal sealed class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

    public Guid UserId
    {
        get
        {
            var value = User?.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            return Guid.TryParse(value, out var id) ? id : Guid.Empty;
        }
    }

    public string Email =>
        User?.FindFirst(JwtRegisteredClaimNames.Email)?.Value ?? string.Empty;

    public bool IsAdmin =>
        User?.Claims.Any(c => c.Type == "permissions" && c.Value == Permissions.ManageUsers) ?? false;
}
