const STATUS_STYLES = {
  initializing: "bg-gold/15 text-gold border-gold/30",
  "in-progress": "bg-rust/10 text-rust border-rust/30",
  delivered: "bg-pine/10 text-pine border-pine/30",
  cancelled: "bg-ink/10 text-ink/50 border-ink/20",
};

const STATUS_LABELS = {
  initializing: "Initializing",
  "in-progress": "In Progress",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const StatusBadge = ({ status }) => (
  <span
    className={`tick-label inline-flex items-center px-2.5 py-1 rounded-full border ${
      STATUS_STYLES[status] || STATUS_STYLES.initializing
    }`}
  >
    {STATUS_LABELS[status] || status}
  </span>
);

export default StatusBadge;
