using System.ComponentModel.DataAnnotations;
namespace TaskManager.API.Models;

public class Task
{
	public Guid Id { get; set; }

	[Required(ErrorMessage = "O título da tarefa é obrigatório.")]
	[StringLength(100, ErrorMessage = "O título deve ter no máximo 100 caracteres.")]
	public string Title { get; set; } = string.Empty;

	[StringLength(500, ErrorMessage = "A descrição deve ter no máximo 500 caracteres.")]
	public string Description { get; set; } = string.Empty;

	public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

	public DateTime? DueDate { get; set; }

	public bool IsCompleted { get; set; } = false;
}

