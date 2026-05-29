// src/SpaceLearning.Domain/Errors/DomainErrors.SpaceObject.cs
using Domain.Shared;

namespace Domain.Errors;

public static partial class DomainErrors
{
    public static class SpaceObject
    {
        public static readonly Error NotFound =
            new("SpaceObject.NotFound", "The space object with the specified identifier was not found.");

        public static readonly Error AlreadyPublished =
            new("SpaceObject.AlreadyPublished", "The space object is already published.");

        public static readonly Error Locked =
            new("SpaceObject.Locked", "The space object is locked and cannot be accessed.");

        public static readonly Error PrerequisiteNotMet =
            new("SpaceObject.PrerequisiteNotMet", "Not all prerequisites for this space object have been completed.");

        public static readonly Error NotPublished =
            new("SpaceObject.NotPublished", "The space object has not been published yet.");

        public static readonly Error AlreadyStarted =
            new("SpaceObject.AlreadyStarted", "The space object has already been started.");

        public static readonly Error AlreadyCompleted =
            new("SpaceObject.AlreadyCompleted", "The space object has already been completed.");
    }
}
