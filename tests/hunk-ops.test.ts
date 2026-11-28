import assert from "node:assert/strict";
import { replaceExactLines } from "../hunk-ops";

assert.equal(replaceExactLines("a\nb\nc\n", 2, 1, "b", "x\ny"), "a\nx\ny\nc\n");
assert.equal(replaceExactLines("a\nx\ny\nb\n", 2, 2, "x\ny", ""), "a\nb\n");
assert.equal(replaceExactLines("a\nb\n", 3, 0, "", "x\ny"), "a\nb\nx\ny\n");
assert.equal(replaceExactLines("a\nx", 2, 1, "x", "y"), "a\ny");
assert.throws(() => replaceExactLines("a\nz\n", 2, 1, "b", "x"), /hunk 位置已變動/);

console.log("hunk operation edge cases passed");
