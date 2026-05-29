// src/SpaceLearning.Domain/Primitives/AggregateRoot.cs
namespace Domain.Primitives;

public abstract class AggregateRoot : Entity
{
    protected AggregateRoot(Guid id) : base(id) { }

    protected AggregateRoot() { }

    protected void RaiseDomainEvent(IDomainEvent domainEvent) => AddDomainEvent(domainEvent);
}
