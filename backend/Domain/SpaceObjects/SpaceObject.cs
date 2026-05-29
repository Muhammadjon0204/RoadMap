// src/SpaceLearning.Domain/SpaceObjects/SpaceObject.cs
using Domain.Enums;
using Domain.Errors;
using Domain.Primitives;
using Domain.Shared;

namespace Domain.SpaceObjects;

public sealed class SpaceObject : AggregateRoot
{
    private readonly List<Material> _materials = [];
    private readonly List<SpaceObjectPrerequisite> _prerequisites = [];

    private SpaceObject() { }

    private SpaceObject(
        Guid id,
        string title,
        string description,
        SpaceObjectType type,
        int phaseNumber,
        int orderInPhase,
        double coordinateX,
        double coordinateY,
        double coordinateZ,
        string iconCode,
        string color,
        string glowColor) : base(id)
    {
        Title = title;
        Description = description;
        Type = type;
        PhaseNumber = phaseNumber;
        OrderInPhase = orderInPhase;
        CoordinateX = coordinateX;
        CoordinateY = coordinateY;
        CoordinateZ = coordinateZ;
        IconCode = iconCode;
        Color = color;
        GlowColor = glowColor;
        Status = SpaceObjectStatus.Locked;
        IsPublished = false;
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = DateTime.UtcNow;
    }

    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public SpaceObjectType Type { get; private set; }
    public SpaceObjectStatus Status { get; private set; }
    public int PhaseNumber { get; private set; }
    public int OrderInPhase { get; private set; }
    public double CoordinateX { get; private set; }
    public double CoordinateY { get; private set; }
    public double CoordinateZ { get; private set; }
    public string IconCode { get; private set; } = string.Empty;
    public string Color { get; private set; } = string.Empty;
    public string GlowColor { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public bool IsPublished { get; private set; }
    public DateTime? PublishedAt { get; private set; }

    public IReadOnlyList<Material> Materials => _materials.AsReadOnly();
    public IReadOnlyList<SpaceObjectPrerequisite> Prerequisites => _prerequisites.AsReadOnly();

    public static Result<SpaceObject> Create(
        Guid id,
        string title,
        string description,
        SpaceObjectType type,
        int phaseNumber,
        int orderInPhase,
        double coordinateX,
        double coordinateY,
        double coordinateZ,
        string iconCode,
        string color,
        string glowColor)
    {
        if (string.IsNullOrWhiteSpace(title))
            return Result.Failure<SpaceObject>(DomainErrors.SpaceObject.NotFound);

        var spaceObject = new SpaceObject(
            id, title, description, type, phaseNumber, orderInPhase,
            coordinateX, coordinateY, coordinateZ, iconCode, color, glowColor);

        return Result.Success(spaceObject);
    }

    public Result Publish()
    {
        if (IsPublished)
            return Result.Failure(DomainErrors.SpaceObject.AlreadyPublished);

        IsPublished = true;
        PublishedAt = DateTime.UtcNow;
        Status = SpaceObjectStatus.Available;
        UpdatedAt = DateTime.UtcNow;
        return Result.Success();
    }

    public Result Unpublish()
    {
        IsPublished = false;
        Status = SpaceObjectStatus.Locked;
        UpdatedAt = DateTime.UtcNow;
        return Result.Success();
    }

    public void Update(
        string title,
        string description,
        SpaceObjectType type,
        int phaseNumber,
        int orderInPhase,
        double coordinateX,
        double coordinateY,
        double coordinateZ,
        string iconCode,
        string color,
        string glowColor)
    {
        Title = title;
        Description = description;
        Type = type;
        PhaseNumber = phaseNumber;
        OrderInPhase = orderInPhase;
        CoordinateX = coordinateX;
        CoordinateY = coordinateY;
        CoordinateZ = coordinateZ;
        IconCode = iconCode;
        Color = color;
        GlowColor = glowColor;
        UpdatedAt = DateTime.UtcNow;
    }

    public void AddMaterial(Material material) => _materials.Add(material);

    public Result RemoveMaterial(Guid materialId)
    {
        var material = _materials.FirstOrDefault(m => m.Id == materialId);
        if (material is null)
            return Result.Failure(DomainErrors.Material.NotFound);

        _materials.Remove(material);
        UpdatedAt = DateTime.UtcNow;
        return Result.Success();
    }

    public void AddPrerequisite(Guid requiredSpaceObjectId)
    {
        if (!_prerequisites.Any(p => p.RequiredSpaceObjectId == requiredSpaceObjectId))
            _prerequisites.Add(new SpaceObjectPrerequisite(Guid.NewGuid(), Id, requiredSpaceObjectId));
    }

    public bool IsAccessibleBy(UserProgress[] userProgressList)
    {
        if (!IsPublished) return false;
        if (!_prerequisites.Any()) return true;

        return _prerequisites.All(prereq =>
            userProgressList.Any(up =>
                up.SpaceObjectId == prereq.RequiredSpaceObjectId &&
                up.Status == ProgressStatus.Completed));
    }
}
