// "Sam Tester" becomes "Sam T.", because anyone can read reviews
export const publicName = (name = "") => {
  const [first, ...rest] = name.trim().split(/\s+/);
  if (!first) return "Former customer";
  return rest.length ? `${first} ${rest.at(-1)[0].toUpperCase()}.` : first;
};
