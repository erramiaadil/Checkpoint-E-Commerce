import AuditLog from "../models/AuditLog.js";
import { ACTIONS } from "../utils/audit.js";
import { paginate } from "../utils/paginate.js";
import { contains, readText } from "../utils/query.js";

// @desc    Search the audit log, newest first, one page at a time
// @route   GET /api/audit?search=&action=&page=
// @access  Private/Admin
export const getAuditLog = async (req, res) => {
  const search = readText(req.query.search);
  const action = readText(req.query.action);
  const pipeline = [
    ...(action ? [{ $match: { action } }] : []),
    ...(search
      ? [
          {
            $match: {
              $or: ["actor.name", "target", "details"].map((field) => ({
                [field]: contains(search),
              })),
            },
          },
        ]
      : []),
  ];
  const { items, ...rest } = await paginate(AuditLog, pipeline, {
    query: req.query,
    sort: { createdAt: -1 },
  });
  res.json({
    ...rest,
    items: items.map((item) => ({
      ...item,
      label: ACTIONS[item.action] ?? item.action,
    })),
    actions: Object.entries(ACTIONS).map(([value, label]) => ({ value, label })),
  });
};
