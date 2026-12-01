import { expect, test } from "vitest";
import { metadata } from "./layout";
test("identidad de la aplicación", () => {
  expect(metadata.title).toBe("Nico Study Hub");
});
