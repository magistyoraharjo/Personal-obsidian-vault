const MATERIAL_REQUEST_TOTAL_CONFIG = {
  parent_doctype: "Material Request",
  child_doctype: "Material Request Item",
  items_field: "items",
  qty_field: "qty",
  rate_field: "rate",
  total_field: "custom_total_amount"
};

function update_material_request_total(frm) {
  const config = MATERIAL_REQUEST_TOTAL_CONFIG;
  const total = (frm.doc[config.items_field] || []).reduce(
    (sum, row) => sum + flt(row[config.qty_field]) * flt(row[config.rate_field]),
    0
  );

  if (flt(frm.doc[config.total_field]) !== total) {
    frm.set_value(config.total_field, total);
  }
}

frappe.ui.form.on(MATERIAL_REQUEST_TOTAL_CONFIG.parent_doctype, {
  refresh: update_material_request_total,
  validate: update_material_request_total
});

const material_request_item_events = {
  [MATERIAL_REQUEST_TOTAL_CONFIG.qty_field]: update_material_request_total,
  [MATERIAL_REQUEST_TOTAL_CONFIG.rate_field]: update_material_request_total,
  [`${MATERIAL_REQUEST_TOTAL_CONFIG.items_field}_add`]: update_material_request_total,
  [`${MATERIAL_REQUEST_TOTAL_CONFIG.items_field}_remove`]: update_material_request_total
};

frappe.ui.form.on(
  MATERIAL_REQUEST_TOTAL_CONFIG.child_doctype,
  material_request_item_events
);
