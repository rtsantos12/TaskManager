using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskManager.API.Data;

namespace TaskManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
	private readonly AppDbContext _context;

	public TasksController(AppDbContext context)
	{
		_context = context;
	}

	[HttpGet]
	public async Task<IActionResult> GetAll()
	{
		var tasks = await _context.Tasks.ToListAsync();

		return Ok(tasks);
	}
	[HttpPost]
	public async Task<IActionResult> Create(TaskManager.API.Models.Task task)
	{
		_context.Tasks.Add(task);

		await _context.SaveChangesAsync();

		return CreatedAtAction(nameof(GetAll), new { id = task.Id }, task);
	}
	[HttpGet("{id}")]
	public async Task<IActionResult> GetById(Guid id)
	{
		var task = await _context.Tasks.FindAsync(id);

		if (task == null)
		{
			return NotFound();
		}

		return Ok(task);
	}
	[HttpPut("{id}")]
	public async Task<IActionResult> Update(Guid id, TaskManager.API.Models.Task updatedTask)
	{
		
		var task = await _context.Tasks.FindAsync(id);

		if (task == null)
		{
			return NotFound();
		}

		task.Title = updatedTask.Title;
		task.Description = updatedTask.Description;
		task.DueDate = updatedTask.DueDate;
		task.IsCompleted = updatedTask.IsCompleted;

		await _context.SaveChangesAsync();

		return NoContent();
	}
	[HttpDelete("{id}")]
	public async Task<IActionResult> Delete(Guid id)
	{
		var task = await _context.Tasks.FindAsync(id);

		if (task == null)
		{
			return NotFound();
		}

		_context.Tasks.Remove(task);

		await _context.SaveChangesAsync();

		return NoContent();
	}
}
