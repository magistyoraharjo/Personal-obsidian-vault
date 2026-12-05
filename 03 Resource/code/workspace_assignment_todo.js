const todo_list = root_element.querySelector(".assignment-todo-list");
const todo_status = root_element.querySelector(".assignment-todo-status");
const todo_count = root_element.querySelector(".assignment-todo-count");
const todo_refresh = root_element.querySelector(".assignment-todo-refresh");

async function load_assignment_todos() {
  todo_refresh.disabled = true;
  todo_status.hidden = false;
  todo_status.textContent = "Loading...";

  try {
    const todos = await frappe.db.get_list("ToDo", {
      fields: ["name", "description", "reference_type", "reference_name"],
      filters: {
        status: "Open",
        allocated_to: frappe.session.user
      },
      order_by: "creation asc",
      limit: 100
    });

    render_assignment_todos(todos);
  } catch (error) {
    console.error(error);
    todo_status.textContent = "Could not load assignments.";
  } finally {
    todo_refresh.disabled = false;
  }
}

function render_assignment_todos(todos) {
  todo_list.replaceChildren();
  todo_count.textContent = todos.length;

  if (!todos.length) {
    todo_status.hidden = false;
    todo_status.textContent = "No open assignments.";
    return;
  }

  todo_status.hidden = true;

  for (const todo of todos) {
    todo_list.append(make_assignment_row(todo));
  }
}

function make_assignment_row(todo) {
  const row = document.createElement("div");
  row.className = "assignment-todo-row";

  const content = document.createElement("div");
  content.className = "assignment-todo-content";

  const title = document.createElement("a");
  title.className = "assignment-todo-title";
  title.href = "#";
  title.textContent = [todo.reference_type, todo.reference_name]
    .filter(Boolean)
    .join(" ") || "Assignment";
  title.addEventListener("click", event => {
    event.preventDefault();

    if (todo.reference_type && todo.reference_name) {
      frappe.set_route("Form", todo.reference_type, todo.reference_name);
    }
  });

  const description = document.createElement("div");
  description.className = "assignment-todo-description";
  description.textContent = assignment_text(todo.description);

  content.append(title);
  if (description.textContent) {
    content.append(description);
  }

  const done = document.createElement("button");
  done.className = "btn btn-sm btn-primary";
  done.type = "button";
  done.textContent = "Done";
  done.addEventListener("click", async () => {
    done.disabled = true;

    try {
      await frappe.db.set_value("ToDo", todo.name, "status", "Closed");
      await load_assignment_todos();
    } catch (error) {
      console.error(error);
      done.disabled = false;
      frappe.msgprint("Could not close assignment.");
    }
  });

  row.append(content, done);
  return row;
}

function assignment_text(html) {
  return new DOMParser()
    .parseFromString(html || "", "text/html")
    .body.textContent.trim();
}

todo_refresh.addEventListener("click", load_assignment_todos);
load_assignment_todos();
