// Pieces of MongoDB queries shared by the order list and the sales figures

// Orders placed before statuses existed only have isDelivered
export const withStatus = {
  $addFields: {
    status: {
      $ifNull: [
        "$status",
        { $cond: ["$isDelivered", "delivered", "processing"] },
      ],
    },
  },
};

// Cancelled orders are left out of every sales figure
export const onlySales = { $match: { status: { $ne: "cancelled" } } };
