// src/SpaceLearning.Domain/Errors/DomainErrors.User.cs
using Domain.Shared;

namespace Domain.Errors;

public static partial class DomainErrors
{
    public static class User
    {
        public static readonly Error NotFound =
            new("User.NotFound", "The user with the specified identifier was not found.");

        public static readonly Error InvalidCredentials =
            new("User.InvalidCredentials", "The provided credentials are invalid.");

        public static readonly Error EmailAlreadyExists =
            new("User.EmailAlreadyExists", "A user with this email address already exists.");

        public static readonly Error Deactivated =
            new("User.Deactivated", "The user account has been deactivated.");
    }
}
