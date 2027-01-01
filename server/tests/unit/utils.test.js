import { describe, expect, it } from "vitest";
import { readOrderItems } from "../../controllers/orderController.js";
import { roundMoney } from "../../utils/money.js";
import { publicName } from "../../utils/publicName.js";
import { contains, readNumber, readText, readTimeZone } from "../../utils/query.js";

const ID = "a".repeat(24);
const OTHER = "b".repeat(24);

describe("roundMoney", () => {
  it.each([
    [0.1 + 0.2, 0.3],
    [19.99 * 3, 59.97],
    [10, 10],
    [0, 0],
  ])("rounds %d to %d", (amount, rounded) => {
    expect(roundMoney(amount)).toBe(rounded);
  });
});

describe("publicName", () => {
  it.each([
    ["Sam Tester", "Sam T."],
    ["Sam", "Sam"],
    ["  Sam   van  tester ", "Sam T."],
    ["", "Former customer"],
    [undefined, "Former customer"],
  ])("shows %j as %j", (name, shown) => {
    expect(publicName(name)).toBe(shown);
  });
});

describe("reading search values", () => {
  it("trims text and ignores lists", () => {
    expect(readText("  lamp ")).toBe("lamp");
    expect(readText(["a", "b"])).toBe("");
    expect(readText(undefined)).toBe("");
  });

  it.each([
    ["12.5", 12.5],
    ["0", 0],
    ["", 7],
    ["abc", 7],
    ["Infinity", 7],
    [undefined, 7],
  ])("reads the number %j as %d", (value, number) => {
    expect(readNumber(value, 7)).toBe(number);
  });

  it("looks for special characters as plain text", () => {
    const find = (text, inside) =>
      // eslint-disable-next-line security/detect-non-literal-regexp -- what is being tested
      new RegExp(contains(text).$regex, "i").test(inside);
    expect(find("LAMP", "Desk lamp")).toBe(true);
    expect(find(".*", "Desk lamp")).toBe(false);
    expect(find("(5)", "Lamp (5)")).toBe(true);
  });

  it("falls back to UTC for an unknown time zone", () => {
    expect(readTimeZone("Europe/Paris")).toBe("Europe/Paris");
    expect(readTimeZone("Mars/Crater")).toBe("UTC");
    expect(readTimeZone()).toBe("UTC");
  });
});

describe("readOrderItems", () => {
  it("combines lines for the same product", () => {
    const { quantities } = readOrderItems([
      { _id: ID, qty: 1 },
      { _id: OTHER, qty: 2 },
      { _id: ID, qty: 3 },
    ]);
    expect([...quantities]).toEqual([
      [ID, 4],
      [OTHER, 2],
    ]);
  });

  it.each([
    ["nothing", undefined, "No order items"],
    ["an empty list", [], "No order items"],
    ["a wrong id", [{ _id: "x", qty: 1 }], "Invalid product"],
    ["an object as id", [{ _id: { $ne: null }, qty: 1 }], "Invalid product"],
    ["zero items", [{ _id: ID, qty: 0 }], "Quantity"],
    ["a negative quantity", [{ _id: ID, qty: -2 }], "Quantity"],
    ["half an item", [{ _id: ID, qty: 1.5 }], "Quantity"],
    ["a quantity as text", [{ _id: ID, qty: "2" }], "Quantity"],
  ])("refuses %s", (_, items, problem) => {
    expect(readOrderItems(items).problem).toContain(problem);
  });
});
