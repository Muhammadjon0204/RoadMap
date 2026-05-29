// src/SpaceLearning.Domain/SpaceObjects/SpaceObjectPrerequisite.cs
using Domain.Primitives;

namespace Domain.SpaceObjects;

public sealed class SpaceObjectPrerequisite : Entity
{
    private SpaceObjectPrerequisite() { }

    public SpaceObjectPrerequisite(Guid id, Guid spaceObjectId, Guid requiredSpaceObjectId) : base(id)
    {
        SpaceObjectId = spaceObjectId;
        RequiredSpaceObjectId = requiredSpaceObjectId;
    }

    public Guid SpaceObjectId { get; private set; }
    public Guid RequiredSpaceObjectId { get; private set; }
}
