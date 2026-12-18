import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { displayDay, shortDate } from "../src/features/astal/displayDay";

test("Dagbog og historik angiver i går og årsskiftet ens", () => {
  assert.equal(displayDay("2027-01-01", "2027-01-01"), "I dag");
  assert.equal(displayDay("2026-12-31", "2027-01-01"), "I går");
  assert.equal(displayDay("2026-12-30", "2027-01-01"), "30. dec. 2026");
  assert.equal(shortDate("2026-12-07", "2026-12-10"), "7. dec.");
});

test("Lister og kort i Asta har ingen løse tekststrenge direkte i View eller fragmenter", () => {
  const issues: string[] = [];
  for (const name of [
    "astal/AstalApp",
    "astal/Day",
    "astal/Journal",
    "astal/Dashboard",
    "astal/visual",
    "kb/LibraryPanel",
  ]) {
    const path = "src/features/" + name + ".tsx";
    const source = ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    function visit(node: ts.Node) {
      if (
        ts.isJsxFragment(node) ||
        (ts.isJsxElement(node) &&
          ["View", "ScrollView", "Touch"].includes(
            node.openingElement.tagName.getText(source),
          ))
      ) {
        for (const child of node.children) {
          if (
            (ts.isJsxText(child) && child.text.trim()) ||
            (ts.isJsxExpression(child) &&
              child.expression &&
              ts.isStringLiteral(child.expression) &&
              child.expression.text)
          ) {
            issues.push(
              name +
                " line " +
                (source.getLineAndCharacterOfPosition(child.getStart(source))
                  .line +
                  1),
            );
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  assert.deepEqual(issues, []);
});
