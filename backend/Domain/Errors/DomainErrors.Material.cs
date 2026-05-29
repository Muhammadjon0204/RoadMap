// src/SpaceLearning.Domain/Errors/DomainErrors.Material.cs
using Domain.Shared;

namespace Domain.Errors;

public static partial class DomainErrors
{
    public static class Material
    {
        public static readonly Error NotFound =
            new("Material.NotFound", "The material with the specified identifier was not found.");

        public static readonly Error InvalidContentType =
            new("Material.InvalidContentType", "The provided content type is not valid.");
    }
}
