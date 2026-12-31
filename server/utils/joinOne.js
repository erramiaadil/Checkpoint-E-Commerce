// Aggregation stages that swap an id for the document it points to, keeping
// only the wanted fields. The field is missing if that document was deleted.
export const joinOne = (Model, field, wanted) => [
  {
    $lookup: {
      from: Model.collection.name,
      localField: field,
      foreignField: "_id",
      pipeline: [{ $project: wanted }],
      as: field,
    },
  },
  { $addFields: { [field]: { $first: `$${field}` } } },
];
