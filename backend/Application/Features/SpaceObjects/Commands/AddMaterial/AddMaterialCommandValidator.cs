// src/SpaceLearning.Application/Features/SpaceObjects/Commands/AddMaterial/AddMaterialCommandValidator.cs
using FluentValidation;

namespace Application.Features.SpaceObjects.Commands.AddMaterial;

public sealed class AddMaterialCommandValidator : AbstractValidator<AddMaterialCommand>
{
    public AddMaterialCommandValidator()
    {
        RuleFor(x => x.SpaceObjectId)
            .NotEmpty().WithMessage("Space object ID is required.");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Title is required.")
            .MaximumLength(300).WithMessage("Title cannot exceed 300 characters.");

        RuleFor(x => x.ContentType)
            .IsInEnum().WithMessage("Invalid content type.");

        RuleFor(x => x.Order)
            .GreaterThan(0).WithMessage("Order must be greater than 0.");
    }
}
