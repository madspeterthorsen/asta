import test from "node:test";
import assert from "node:assert/strict";
import {
  ChatDrafts,
  draftKey,
  chatFooter,
  lessonBack,
} from "../src/features/chat/chatNavigation";

test("Chat åbnet fra en aktiv øvelse viser vejen tilbage uden faneskift", () => {
  assert.equal(chatFooter(true, false, true), "resume");
  assert.equal(chatFooter(true, false, false), "tabs");
  assert.equal(chatFooter(false, false, true), "hidden");
  assert.equal(chatFooter(true, true, true), "hidden");
});
test("Tilbage i en øvelse fra chat bruger samme stopvalg og venter under lagring", () => {
  assert.equal(lessonBack(false, false, true), "confirm");
  assert.equal(lessonBack(false, true, true), "resume");
  assert.equal(lessonBack(false, false, false), "leave");
  assert.equal(lessonBack(true, true, true), "wait");
  assert.equal(lessonBack(true, false, false), "wait");
});
test("Chatkladder for forskellige trin holdes adskilt og overlever genåbning", () => {
  const drafts = new ChatDrafts(),
    plain = draftKey(),
    first = draftKey({ topic: "alone", step: 0 }),
    next = draftKey({ topic: "alone", step: 1 });
  assert.equal(drafts.switchTo(plain, "Hjem"), undefined);
  assert.equal(drafts.switchTo(first, "Hjem"), "");
  assert.equal(drafts.switchTo(first, "Dør"), undefined);
  assert.equal(drafts.switchTo(next, "Dør"), "");
  assert.equal(drafts.switchTo(plain, "Nøgler"), "Hjem");
  assert.equal(drafts.switchTo(first, ""), "Dør");
  assert.equal(drafts.switchTo(plain, ""), "");
  assert.equal(drafts.switchTo(next, ""), "Nøgler");
});
