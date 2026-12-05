CONFIG = {
    "role_field": "custom_role",
    "users_table": "users",
    "user_field": "user",
    "excluded_users": ["Administrator",'pttimboel+api@pttimboel.com','magistyo@pttimboel.com'],  # Add API User IDs here.
}

assignment_rules = frappe.get_all(
    "Assignment Rule",
    filters={
        CONFIG["role_field"]: ["is", "set"],
        "disabled": 0,
    },
    pluck="name",
)

for assignment_rule in assignment_rules:
    rule = frappe.get_doc("Assignment Rule", assignment_rule)
    role = rule.get(CONFIG["role_field"])

    role_users = frappe.get_all(
        "Has Role",
        filters={
            "parenttype": "User",
            "role": role,
        },
        pluck="parent",
    )

    enabled_users = []
    if role_users:
        enabled_users = frappe.get_all(
            "User",
            filters={
                "name": ["in", role_users],
                "enabled": 1,
                "user_type": "System User",
            },
            pluck="name",
            order_by="full_name asc",
        )
        enabled_users = [
            user for user in enabled_users if user not in CONFIG["excluded_users"]
        ]

    current_users = [row.get(CONFIG["user_field"]) for row in rule.get(CONFIG["users_table"])]
    invalid_last_user = rule.last_user and rule.last_user not in enabled_users

    if current_users != enabled_users or invalid_last_user:
        rule.set(CONFIG["users_table"], [])
        for user in enabled_users:
            rule.append(CONFIG["users_table"], {CONFIG["user_field"]: user})

        if invalid_last_user:
            rule.last_user = None

        rule.save(ignore_permissions=True)
