import { readNumber } from "./query.js";

const MAX_PAGE_SIZE = 50;

// Runs an aggregation one page at a time.
//   pipeline  the stages that decide what is in the list
//   sort      newest first is added to it, so equal items keep a fixed order
//   finish    stages only needed for the items on this page
export const paginate = async (
  Model,
  pipeline,
  { query, sort, size = 20, finish = [] },
) => {
  const wanted = Math.floor(readNumber(query.limit, size));
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, wanted));

  const [counted] = await Model.aggregate([...pipeline, { $count: "total" }]);
  const total = counted?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / limit));
  // A page past the end gives the last page
  const page = Math.min(pages, Math.max(1, Math.floor(readNumber(query.page, 1))));

  const items = await Model.aggregate([
    ...pipeline,
    { $sort: { ...sort, createdAt: -1, _id: -1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
    ...finish,
  ]);
  return { items, total, page, pages };
};
