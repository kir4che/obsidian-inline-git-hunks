import assert from "node:assert/strict";
import { hunkReachesEndOfFile, replaceExactLines } from "../hunk-ops";

assert.equal(replaceExactLines("a\nb\nc\n", 2, 1, "b", "x\ny"), "a\nx\ny\nc\n");
assert.equal(replaceExactLines("a\nx\ny\nb\n", 2, 2, "x\ny", ""), "a\nb\n");
assert.equal(replaceExactLines("a\nb\n", 3, 0, "", "x\ny"), "a\nb\nx\ny\n");
assert.equal(replaceExactLines("a\nx", 2, 1, "x", "y"), "a\ny");
assert.equal(replaceExactLines("before\n", 1, 1, "before", "after", 1, false), "after");
assert.equal(replaceExactLines("before", 1, 1, "before", "after", 1, true), "after\n");
assert.equal(hunkReachesEndOfFile(1, 1, 1), true);
assert.equal(hunkReachesEndOfFile(1, 1, 2), false);
assert.equal(hunkReachesEndOfFile(2, 0, 2), true);
assert.equal(hunkReachesEndOfFile(0, 1, 1), true);
assert.equal(replaceExactLines("a\n\nb\n", 2, 1, "", "", 0), "a\nb\n");
assert.equal(
  replaceExactLines("a\nfoo\n\nb\n", 2, 2, "foo\n", "", 0),
  "a\nb\n",
);
assert.equal(replaceExactLines("a\nb\n", 1, 2, "a\nb", "", 0), "");
assert.equal(replaceExactLines("a\nb\n", 2, 0, "", "", 1), "a\n\nb\n");
assert.throws(
  () => replaceExactLines("a\nz\n", 2, 1, "b", "x"),
  /hunk 位置已變動/,
);

console.log("hunk operation edge cases passed");
