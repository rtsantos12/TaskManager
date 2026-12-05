
// Endereço da nossa API
const API_URL = "/api/Tasks";

// Elementos da página
const taskList = document.getElementById("taskList");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

// Filtro atual das tarefas
let currentFilter = "all";

// Buscar tarefas na API
async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Não foi possível buscar as tarefas.");
        }

        const tasks = await response.json();

        renderTasks(tasks);
        updateStatistics(tasks);

    } catch (error) {
        console.error("Erro:", error);
        taskList.textContent = "Erro ao carregar as tarefas.";
    }
}

// Exibir tarefas na página
function renderTasks(tasks) {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.isCompleted);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.isCompleted);
    }

    if (filteredTasks.length === 0) {
        taskList.textContent = "Nenhuma tarefa encontrada.";
        return;
    }

    filteredTasks.forEach(task => {
        const taskCard = document.createElement("div");

        taskCard.style.padding = "15px";
        taskCard.style.borderBottom = "1px solid #e2e8f0";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "Sem descrição.";

        // Exibir data de vencimento
        const dueDate = document.createElement("p");

        // Verificar se a tarefa está atrasada
        if (
            task.dueDate &&
            new Date(task.dueDate).toLocaleDateString("en-CA") <
            new Date().toLocaleDateString("en-CA") &&
            !task.isCompleted
        ) {
            dueDate.style.color = "#dc2626";
            dueDate.style.fontWeight = "bold";
            dueDate.textContent += " - ATRASADA!";
        }

        if (task.dueDate) {
            const date = new Date(task.dueDate);

            dueDate.textContent = "Vencimento: " +
                date.toLocaleDateString("pt-BR");
        } else {
            dueDate.textContent = "Sem data de vencimento.";
        }

        const status = document.createElement("span");
        status.textContent = task.isCompleted
            ? "Concluída"
            : "Pendente";

        // Botão de concluir tarefa
        const completeButton = document.createElement("button");

        completeButton.textContent = task.isCompleted
            ? "Tarefa concluída"
            : "Marcar como concluída";

        completeButton.disabled = task.isCompleted;

        completeButton.addEventListener("click", function () {
            completeTask(task);
        });

        // Botão de editar tarefa
        const editButton = document.createElement("button");

        editButton.textContent = "Editar";
        editButton.style.marginLeft = "8px";
        editButton.style.backgroundColor = "#64748b";

        editButton.addEventListener("click", function () {
            editTask(task);
        });

        // Botão de excluir tarefa
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Excluir";
        deleteButton.style.marginLeft = "8px";
        deleteButton.style.backgroundColor = "#dc2626";

        deleteButton.addEventListener("click", function () {
            deleteTask(task);
        });

        // Adicionar elementos ao cartão
        taskCard.appendChild(title);
        taskCard.appendChild(description);
        taskCard.appendChild(dueDate);
        taskCard.appendChild(status);
        taskCard.appendChild(document.createElement("br"));
        taskCard.appendChild(completeButton);
        taskCard.appendChild(editButton);
        taskCard.appendChild(deleteButton);

        taskList.appendChild(taskCard);
    });
}

// Atualizar os indicadores
function updateStatistics(tasks) {
    const completed = tasks.filter(task => task.isCompleted).length;
    const pending = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}

// Concluir tarefa
async function completeTask(task) {
    const updatedTask = {
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        isCompleted: true
    };

    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedTask)
        });

        if (!response.ok) {
            throw new Error("Não foi possível concluir a tarefa.");
        }

        await loadTasks();

    } catch (error) {
        console.error("Erro:", error);
        alert(error.message);
    }
}

// Editar tarefa
async function editTask(task) {
    const newTitle = prompt("Digite o novo título:", task.title);

    if (newTitle === null) {
        return;
    }

    if (newTitle.trim() === "") {
        alert("O título não pode ficar vazio.");
        return;
    }

    const newDescription = prompt(
        "Digite a nova descrição:",
        task.description || ""
    );

    if (newDescription === null) {
        return;
    }

    const currentDueDate = task.dueDate
        ? task.dueDate.substring(0, 10)
        : "";

    const newDueDate = prompt(
        "Digite a nova data de vencimento (AAAA-MM-DD) ou deixe vazio:",
        currentDueDate
    );

    if (newDueDate === null) {
        return;
    }

    const updatedTask = {
        title: newTitle.trim(),
        description: newDescription.trim(),
        dueDate: newDueDate.trim() || null,
        isCompleted: task.isCompleted
    };

    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedTask)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Não foi possível editar a tarefa.");
        }

        alert("Tarefa atualizada com sucesso!");

        await loadTasks();

    } catch (error) {
        console.error("Erro ao editar tarefa:", error);
        alert("Erro ao editar tarefa: " + error.message);
    }
}

// Controlar os filtros
const filterButtons = document.querySelectorAll(".filters button");

filterButtons.forEach(button => {
    button.addEventListener("click", function () {
        currentFilter = button.dataset.filter;

        // Atualizar botão ativo
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        loadTasks();
    });
});

// Cadastrar nova tarefa
const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = document.getElementById("titleInput").value;
    const description = document.getElementById("descriptionInput").value;
    const dueDate = document.getElementById("dueDateInput").value;
    console.log("Data selecionada:", dueDate);

    const newTask = {
        title: title,
        description: description,
        dueDate: dueDate || null,
        isCompleted: false
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newTask)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error);
        }

        alert("Tarefa cadastrada com sucesso!");

        taskForm.reset();

        await loadTasks();

    } catch (error) {
        console.error("Erro ao cadastrar tarefa:", error);
        alert("Não foi possível cadastrar a tarefa: " + error.message);
    }
});

// Carregar tarefas quando a página abrir
loadTasks();

// Excluir tarefa
async function deleteTask(task) {

    const confirmation = confirm(
        `Tem certeza que deseja excluir a tarefa "${task.title}"?`
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Não foi possível excluir a tarefa.");
        }

        alert("Tarefa excluída com sucesso!");

        await loadTasks();

    } catch (error) {
        console.error("Erro ao excluir tarefa:", error);
        alert(error.message);
    }
}

