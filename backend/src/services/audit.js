const AuditLog = require("../models/AuditLog");

async function recordAudit({ actor, action, entityType, entityId = "", metadata = {} }) {
  return AuditLog.create({ actor: actor?._id ?? actor ?? null, action, entityType, entityId, metadata });
}

module.exports = { recordAudit };
