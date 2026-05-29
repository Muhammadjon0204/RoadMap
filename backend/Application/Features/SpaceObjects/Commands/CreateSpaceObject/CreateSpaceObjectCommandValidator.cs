// src/SpaceLearning.Application/Features/SpaceObjects/Commands/CreateSpaceObject/CreateSpaceObjectCommandValidator.cs
using FluentValidation;

namespace Application.Features.SpaceObjects.Commands.CreateSpaceObject;

public sealed class CreateSpaceObjectCommandValidator : AbstractValidator<CreateSpaceObjectCommand>
{
    public CreateSpaceObjectCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Title is required.")
            .MaximumLength(200).WithMessage("Title cannot exceed 200 characters.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required.")
            .MaximumLength(2000).WithMessage("Description cannot exceed 2000 characters.");

        RuleFor(x => x.Type)
            .IsInEnum().WithMessage("Invalid space object type.");

        RuleFor(x => x.PhaseNumber)
            .GreaterThan(0).WithMessage("Phase number must be greater than 0.");

        RuleFor(x => x.OrderInPhase)
            .GreaterThan(0).WithMessage("Order in phase must be greater than 0.");

        RuleFor(x => x.IconCode)
            .NotEmpty().WithMessage("Icon code is required.");

        RuleFor(x => x.Color)
            .NotEmpty().WithMessage("Color is required.");

        RuleFor(x => x.GlowColor)
            .NotEmpty().WithMessage("Glow color is required.");
    }
}
