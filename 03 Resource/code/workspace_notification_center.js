const TIMBOEL_NOTIFICATION_CONFIG = {
  title: "Notifications",
  max_items: 50,
  refresh_seconds: 60,
  empty_message: "No unread notifications."
};

const title_element = root_element.querySelector(
  ".timboel-notification-title"
);
const count_element = root_element.querySelector(
  ".timboel-notification-count"
);
const status_element = root_element.querySelector(
  ".timboel-notification-status"
);
const list_element = root_element.querySelector(
  ".timboel-notification-list"
);
const refresh_button = root_element.querySelector(".timboel-refresh");

title_element.textContent = TIMBOEL_NOTIFICATION_CONFIG.title;

async function load_notifications() {
  set_loading(true);

  try {
    const notifications = await frappe.db.get_list("Notification Log", {
      fields: [
        "subject",
        "email_content",
        "type",
        "document_type",
        "document_name",
        "creation"
      ],
      filters: { read: 0 },
      order_by: "creation desc",
      limit: TIMBOEL_NOTIFICATION_CONFIG.max_items
    });

    render_notifications(notifications);
  } catch (error) {
    console.error(error);
    status_element.textContent = "Could not load notifications.";
  } finally {
    set_loading(false);
  }
}

function set_loading(is_loading) {
  refresh_button.disabled = is_loading;
  refresh_button.textContent = is_loading ? "Loading..." : "Refresh";
}

function render_notifications(notifications) {
  list_element.replaceChildren();
  count_element.textContent = notifications.length;

  if (!notifications.length) {
    status_element.hidden = false;
    status_element.textContent = TIMBOEL_NOTIFICATION_CONFIG.empty_message;
    return;
  }

  status_element.hidden = true;

  for (const notification of notifications) {
    list_element.append(make_notification_row(notification));
  }
}

function make_notification_row(notification) {
  const row = document.createElement("article");
  row.className = "timboel-notification-row";

  const content = document.createElement("div");
  content.className = "timboel-notification-content";

  const heading = document.createElement("h3");
  const title = notification.subject || "Notification";

  if (notification.document_type && notification.document_name) {
    const link = document.createElement("a");
    link.href = "#";
    link.textContent = title;
    link.addEventListener("click", event => {
      event.preventDefault();
      frappe.set_route(
        "Form",
        notification.document_type,
        notification.document_name
      );
    });
    heading.append(link);
  } else {
    heading.textContent = title;
  }

  const meta = document.createElement("div");
  meta.className = "timboel-notification-meta";
  meta.textContent = [
    notification.type,
    notification.document_type,
    frappe.datetime.str_to_user(notification.creation)
  ].filter(Boolean).join(" | ");

  const description = document.createElement("div");
  description.className = "timboel-notification-description";
  description.textContent = html_to_text(notification.email_content);

  content.append(heading, meta);
  if (description.textContent) {
    content.append(description);
  }

  row.append(content);
  return row;
}

function html_to_text(value) {
  if (!value) {
    return "";
  }

  return new DOMParser()
    .parseFromString(value, "text/html")
    .body.textContent.trim();
}

refresh_button.addEventListener("click", load_notifications);

load_notifications();

const notification_refresh_timer = setInterval(() => {
  if (!document.body.contains(root_element)) {
    clearInterval(notification_refresh_timer);
    return;
  }

  load_notifications();
}, TIMBOEL_NOTIFICATION_CONFIG.refresh_seconds * 1000);
