import mongoose from "mongoose";

// Who did what, and when. Entries are only ever added: no route changes or
// deletes them. Names are copied, so an entry stays readable after the
// account or product is deleted.
const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actor: {
      _id: mongoose.Schema.Types.ObjectId,
      name: String,
      role: String,
    },
    target: { type: String, default: "" },
    details: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

auditLogSchema.index({ createdAt: -1 });

export default mongoose.model("AuditLog", auditLogSchema);
