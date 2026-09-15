export function formatCurrency(value) {
  if (!value) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatArea(area) {
  if (!area) return "-";

  return `${area} m²`;
}

export function getStatusColor(status) {
  switch (status) {
    case "Available":
      return "#4CAF50";

    case "Booking":
      return "#FFC107";

    case "Sold":
      return "#F44336";

    default:
      return "#D9D9D9";
  }
}

export function getStatusText(status) {
  switch (status) {
    case "Available":
      return "Tersedia";

    case "Booking":
      return "Booking";

    case "Sold":
      return "Terjual";

    default:
      return "-";
  }
}

export function getPaymentType(type) {
  switch (type) {
    case "Cash":
      return "Cash";

    case "Installment":
      return "Cicilan";

    default:
      return "-";
  }
}
