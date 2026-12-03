var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if ((from && typeof from === "object") || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, {
          get: () => from[key],
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable,
        });
  }
  return to;
};
var __toCommonJS = (mod) =>
  __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => InlineGitHunksPlugin,
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var import_state = require("@codemirror/state");
var import_view = require("@codemirror/view");

// hunk-ops.ts
function splitText(text) {
  const trailingNewline = text.endsWith("\n");
  const body = trailingNewline ? text.slice(0, -1) : text;
  return { lines: body ? body.split("\n") : [], trailingNewline };
}
function hunkReachesEndOfFile(newStart, newCount, lineCount) {
  const offset = Math.max(0, newCount === 0 ? newStart : newStart - 1);
  return offset + newCount >= lineCount;
}
function replaceExactLines(
  text,
  start,
  count,
  expected,
  replacement,
  replacementCount,
  resultTrailingNewline,
) {
  const source = splitText(text);
  const expectedLines = count === 0 ? [] : expected.split("\n");
  const replacementLines =
    replacementCount !== void 0
      ? replacementCount === 0
        ? []
        : replacement.split("\n")
      : replacement === ""
        ? []
        : replacement.split("\n");
  const offset = Math.max(0, start - 1);
  const actual = source.lines.slice(offset, offset + count);
  if (
    actual.length !== expectedLines.length ||
    actual.some((line, index) => line !== expectedLines[index])
  ) {
    throw new Error(
      `hunk \u4F4D\u7F6E\u5DF2\u8B8A\u52D5\uFF08\u9810\u671F\u7B2C ${start} \u884C\u5167\u5BB9\u4E0D\u540C\uFF09\uFF0C\u8ACB\u91CD\u65B0\u6574\u7406 diff \u5F8C\u518D\u8A66`,
    );
  }
  const lines = [
    ...source.lines.slice(0, offset),
    ...replacementLines,
    ...source.lines.slice(offset + count),
  ];
  if (lines.length === 0) return "";
  const trailingNewline = resultTrailingNewline ?? source.trailingNewline;
  return lines.join("\n") + (trailingNewline ? "\n" : "");
}

// main.ts
var DEFAULT_SETTINGS = {
  language: "system",
  copyRemovedLines: true,
  folderScope: "all",
  folders: "",
  excludedFiles: "",
  extensions: ".md",
};
var ENGLISH = {
  stage: "Stage this change",
  discard: "Restore this change",
  fileNotFound: "Could not find the active file",
  externalChanged:
    "An external change was detected while you have unsaved edits. Sync is paused; resolve the current edit first.",
  diffChanged: "The content changed. Refresh the diff and try again.",
  stageSuccess: "Change staged",
  discardSuccess: "Change restored",
  stageFailure: "Git change was not applied",
  desktopOnly: "Inline Git Hunks requires Obsidian Desktop",
  refreshCommand: "Refresh Git hunk markers",
  scopeHeading: "Display scope",
  filesFoldersHeading: "Files and folders",
  folderScopeName: "Folder scope",
  allFiles: "All matching files",
  includeFolders: "Only included folders",
  excludeFolders: "Exclude folders",
  foldersName: "Folders",
  foldersDescription: "Vault-relative paths, one per line. Example: novellist/",
  extensionsName: "File extensions",
  extensionsDescription:
    "Extensions separated by commas or new lines. Example: .md",
  filesName: "Excluded files",
  filesDescription:
    "Vault-relative file paths that should never show Git changes.",
  addFolderTitle: "Add folder",
  addFileTitle: "Add excluded file",
  addExtensionTitle: "Add file extension",
  addLabel: "Add",
  removeLabel: "Remove",
  emptyList: "Nothing added yet.",
  saveLabel: "Save",
  cancelLabel: "Cancel",
  settingsHeading: "Language",
  languageName: "Interface language",
  systemLanguage: "System",
  english: "English",
  traditionalChinese: "Traditional Chinese",
  copyRemovedLinesName: "Copy button on removed lines",
  copyRemovedLinesDescription:
    "Show a button that copies the removed text in the diff block.",
  copyRemovedLinesLabel: "Copy removed lines",
};
var TRADITIONAL_CHINESE = {
  stage: "\u66AB\u5B58\u6B64\u8B8A\u66F4",
  discard: "\u5FA9\u539F\u6B64\u8B8A\u66F4",
  fileNotFound:
    "\u627E\u4E0D\u5230\u76EE\u524D\u7DE8\u8F2F\u4E2D\u7684\u6A94\u6848",
  externalChanged:
    "\u5075\u6E2C\u5230\u5916\u90E8\u8B8A\u66F4\uFF0C\u4E14\u76EE\u524D\u6709\u672A\u5132\u5B58\u5167\u5BB9\uFF0C\u5DF2\u66AB\u505C\u540C\u6B65\uFF1B\u8ACB\u5148\u8655\u7406\u76EE\u524D\u7DE8\u8F2F\u5167\u5BB9",
  diffChanged:
    "\u5167\u5BB9\u5DF2\u8B8A\u66F4\uFF0C\u8ACB\u5148\u91CD\u65B0\u6574\u7406 diff \u5F8C\u518D\u8A66",
  stageSuccess: "\u5DF2\u66AB\u5B58\u6B64\u8B8A\u66F4",
  discardSuccess: "\u5DF2\u5FA9\u539F\u6B64\u8B8A\u66F4",
  stageFailure: "Git \u8B8A\u66F4\u672A\u5957\u7528",
  desktopOnly: "Inline Git Hunks \u9700\u8981 Obsidian Desktop",
  refreshCommand: "\u91CD\u65B0\u6574\u7406 Git hunk \u6A19\u8A18",
  scopeHeading: "\u986F\u793A\u7BC4\u570D",
  filesFoldersHeading: "\u6A94\u6848\u8207\u8CC7\u6599\u593E",
  folderScopeName: "\u8CC7\u6599\u593E\u7BC4\u570D",
  allFiles: "\u6240\u6709\u7B26\u5408\u689D\u4EF6\u7684\u6A94\u6848",
  includeFolders: "\u53EA\u986F\u793A\u6307\u5B9A\u8CC7\u6599\u593E",
  excludeFolders: "\u6392\u9664\u6307\u5B9A\u8CC7\u6599\u593E",
  foldersName: "\u8CC7\u6599\u593E",
  foldersDescription:
    "\u8F38\u5165 vault \u76F8\u5C0D\u8DEF\u5F91\uFF0C\u6BCF\u884C\u4E00\u500B\u3002\u4F8B\u5982\uFF1Anovellist/\u3002",
  extensionsName: "\u526F\u6A94\u540D",
  extensionsDescription:
    "\u7528\u9017\u865F\u6216\u63DB\u884C\u5206\u9694\u3002\u4F8B\u5982\uFF1A.md",
  filesName: "\u8981\u6392\u9664\u7684\u6A94\u6848",
  filesDescription:
    "\u8F38\u5165\u4E0D\u5E0C\u671B\u986F\u793A Git \u8B8A\u66F4\u7684 vault \u76F8\u5C0D\u6A94\u6848\u8DEF\u5F91",
  addFolderTitle: "\u65B0\u589E\u8CC7\u6599\u593E",
  addFileTitle: "\u65B0\u589E\u8981\u6392\u9664\u7684\u6A94\u6848",
  addExtensionTitle: "\u65B0\u589E\u6A94\u6848\u526F\u6A94\u540D",
  addLabel: "\u65B0\u589E",
  removeLabel: "\u79FB\u9664",
  emptyList: "\u76EE\u524D\u6C92\u6709\u9805\u76EE\u3002",
  saveLabel: "\u5132\u5B58",
  cancelLabel: "\u53D6\u6D88",
  settingsHeading: "\u8A9E\u8A00",
  languageName: "\u4ECB\u9762\u8A9E\u8A00",
  systemLanguage: "\u6839\u64DA\u7CFB\u7D71",
  english: "\u82F1\u6587",
  traditionalChinese: "\u7E41\u9AD4\u4E2D\u6587",
  copyRemovedLinesName: "\u8907\u88FD\u79FB\u9664\u5167\u5BB9\u6309\u9215",
  copyRemovedLinesDescription:
    "\u5728\u79FB\u9664\u5340\u57DF\u53F3\u4E0A\u89D2\u986F\u793A\u8907\u88FD\u6309\u9215\u3002",
  copyRemovedLinesLabel: "\u8907\u88FD\u79FB\u9664\u5167\u5BB9",
};
function resolveLanguage(setting) {
  if (setting === "en") return "en";
  if (setting === "zh-TW") return "zh-TW";
  return /^(zh|中文)/i.test((0, import_obsidian.getLanguage)())
    ? "zh-TW"
    : "en";
}
var EXTERNAL_SYNC_DELAY_MS = 350;
var { spawn, execFile } = require("child_process");
var setDiffDecorations = import_state.StateEffect.define();
var diffDecorationField = import_state.StateField.define({
  create: () => import_view.Decoration.none,
  update(value, transaction) {
    let next = value.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (effect.is(setDiffDecorations)) next = effect.value;
    }
    return next;
  },
  provide: (field) => import_view.EditorView.decorations.from(field),
});
function runGit(repoRoot, args) {
  return new Promise((resolve, reject) => {
    execFile(
      "git",
      args,
      { cwd: repoRoot, maxBuffer: 4 * 1024 * 1024, encoding: "utf8" },
      (error, stdout) => {
        if (error) reject(error);
        else resolve(stdout);
      },
    );
  });
}
function runGitInput(repoRoot, args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn("git", args, {
      cwd: repoRoot,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `git apply exited with ${code}`));
    });
    child.stdin.end(input);
  });
}
async function stageHunk(plugin, view, file, diff, hunk) {
  const worktreeText = await plugin.readFile(file);
  const editorText = view.state.doc.toString();
  if (normalizeText(worktreeText) !== normalizeText(editorText)) {
    throw new Error(plugin.languageStrings().externalChanged);
  }
  const indexText = await runGit(diff.repoRoot, [
    "show",
    `:${diff.relativePath}`,
  ]);
  const oldOffset = hunk.oldCount === 0 ? hunk.oldStart : hunk.oldStart - 1;
  const worktreeLines = splitText(worktreeText);
  const newOffset = hunk.newCount === 0 ? hunk.newStart : hunk.newStart - 1;
  const reachesEndOfFile = hunkReachesEndOfFile(
    hunk.newStart,
    hunk.newCount,
    worktreeLines.lines.length,
  );
  const nextIndexText = replaceExactLines(
    indexText,
    oldOffset + 1,
    hunk.oldCount,
    hunk.oldText,
    hunk.newText,
    hunk.newCount,
    reachesEndOfFile ? worktreeLines.trailingNewline : void 0,
  );
  replaceExactLines(
    worktreeText,
    newOffset + 1,
    hunk.newCount,
    hunk.newText,
    hunk.newText,
    hunk.newCount,
  );
  const hash = (
    await runGitInput(
      diff.repoRoot,
      ["hash-object", "-w", "--stdin"],
      nextIndexText,
    )
  ).trim();
  const mode =
    (await runGit(diff.repoRoot, ["ls-files", "-s", "--", diff.relativePath]))
      .trim()
      .split(/\s+/)[0] || "100644";
  await runGit(diff.repoRoot, [
    "update-index",
    "--add",
    "--cacheinfo",
    `${mode},${hash},${diff.relativePath}`,
  ]);
}
async function discardHunk(plugin, view, file, diff, hunk) {
  const worktreeText = await plugin.readFile(file);
  const editorText = view.state.doc.toString();
  if (normalizeText(worktreeText) !== normalizeText(editorText)) {
    throw new Error(plugin.languageStrings().externalChanged);
  }
  const newOffset = hunk.newCount === 0 ? hunk.newStart : hunk.newStart - 1;
  const nextWorktreeText = replaceExactLines(
    worktreeText,
    newOffset + 1,
    hunk.newCount,
    hunk.newText,
    hunk.oldText,
    hunk.oldCount,
  );
  const scrollTop = view.scrollDOM.scrollTop;
  const scrollLeft = view.scrollDOM.scrollLeft;
  const restoreScroll = () => {
    view.scrollDOM.scrollTop = scrollTop;
    view.scrollDOM.scrollLeft = scrollLeft;
  };
  const currentDoc = view.state.doc;
  if (hunk.newCount > 0) {
    const firstLine = currentDoc.line(
      Math.min(hunk.newStart, currentDoc.lines),
    );
    const lastLine = currentDoc.line(
      Math.min(hunk.newStart + hunk.newCount - 1, currentDoc.lines),
    );
    const to =
      lastLine.number === currentDoc.lines && !editorText.endsWith("\n")
        ? currentDoc.length
        : lastLine.to;
    view.dispatch({
      changes: { from: firstLine.from, to, insert: hunk.oldText },
    });
  } else {
    const position =
      hunk.newStart <= currentDoc.lines
        ? currentDoc.line(Math.max(1, hunk.newStart)).from
        : currentDoc.length;
    const insert =
      position < currentDoc.length
        ? `${hunk.oldText}
`
        : hunk.oldText;
    view.dispatch({ changes: { from: position, to: position, insert } });
  }
  await plugin.writeFile(file, nextWorktreeText);
  restoreScroll();
  requestAnimationFrame(restoreScroll);
}
function parseDiff(output) {
  const lines = output.split("\n");
  const firstHunk = lines.findIndex((line) => line.startsWith("@@ "));
  if (firstHunk < 0) return [];
  const prefix = lines.slice(0, firstHunk).join("\n") + "\n";
  const hunks = [];
  let currentStart = -1;
  for (let index = firstHunk; index <= lines.length; index++) {
    if (index < lines.length && lines[index].startsWith("@@ ")) {
      if (currentStart >= 0) addHunk(lines.slice(currentStart, index));
      currentStart = index;
    }
  }
  if (currentStart >= 0) addHunk(lines.slice(currentStart));
  return hunks;
  function addHunk(hunkLines) {
    const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(
      hunkLines[0],
    );
    if (!match) return;
    const oldStart = Number(match[1]);
    const oldCount = Number(match[2] ?? 1);
    const newStart = Number(match[3]);
    const newCount = Number(match[4] ?? 1);
    const kind =
      oldCount === 0 ? "added" : newCount === 0 ? "deleted" : "modified";
    const line = Math.max(1, newCount === 0 ? newStart : newStart);
    const oldText = hunkLines
      .slice(1)
      .filter(
        (lineText) => lineText.startsWith(" ") || lineText.startsWith("-"),
      )
      .map((lineText) => lineText.slice(1))
      .join("\n");
    const newText = hunkLines
      .slice(1)
      .filter(
        (lineText) => lineText.startsWith(" ") || lineText.startsWith("+"),
      )
      .map((lineText) => lineText.slice(1))
      .join("\n");
    const deletedRows = [];
    const addedNewLines = [];
    let oldLine = oldStart;
    let newLine = newStart;
    for (const lineText of hunkLines.slice(1)) {
      if (lineText.startsWith("-")) {
        deletedRows.push({ line: oldLine, text: lineText.slice(1) });
        oldLine++;
      } else if (lineText.startsWith("+")) {
        addedNewLines.push(newLine++);
      } else if (lineText.startsWith(" ")) {
        oldLine++;
        newLine++;
      }
    }
    hunks.push({
      id: `${oldStart}:${oldCount}:${newStart}:${newCount}`,
      oldStart,
      oldCount,
      newStart,
      newCount,
      kind,
      line,
      oldText,
      newText,
      deletedRows,
      addedNewLines,
      patch: prefix + hunkLines.join("\n") + "\n",
    });
  }
}
async function getGitDiff(vaultRoot, file) {
  const absolutePath = `${vaultRoot}/${file.path}`;
  let repoRoot;
  try {
    repoRoot = (
      await runGit(vaultRoot, ["rev-parse", "--show-toplevel"])
    ).trim();
  } catch {
    return null;
  }
  const relativePath = absolutePath.startsWith(`${repoRoot}/`)
    ? absolutePath.slice(repoRoot.length + 1)
    : file.path;
  try {
    const output = await runGit(repoRoot, [
      "diff",
      "--no-ext-diff",
      "--no-color",
      "--unified=0",
      "--",
      relativePath,
    ]);
    return { repoRoot, relativePath, hunks: parseDiff(output) };
  } catch {
    return null;
  }
}
var HunkMarker = class extends import_view.GutterMarker {
  constructor(hunk, labels = ENGLISH) {
    super();
    this.hunk = hunk;
    this.labels = labels;
  }
  toDOM() {
    const wrapper = document.createElement("span");
    const replacementClass =
      this.hunk.deletedRows.length > 0 && this.hunk.addedNewLines.length > 0
        ? " git-hunk-replacement"
        : "";
    wrapper.className = `git-hunk-marker git-hunk-${this.hunk.kind}${replacementClass}`;
    wrapper.dataset.hunkId = this.hunk.id;
    const stage = document.createElement("button");
    stage.className = "git-hunk-stage";
    stage.dataset.action = "stage";
    stage.title = this.labels.stage;
    stage.setAttribute("aria-label", this.labels.stage);
    (0, import_obsidian.setIcon)(stage, "plus");
    const discard = document.createElement("button");
    discard.className = "git-hunk-discard";
    discard.dataset.action = "discard";
    discard.title = this.labels.discard;
    discard.setAttribute("aria-label", this.labels.discard);
    (0, import_obsidian.setIcon)(discard, "undo-2");
    wrapper.append(discard, stage);
    return wrapper;
  }
};
var DeletedLinesWidget = class extends import_view.WidgetType {
  constructor(rows, showCopy, copyLabel) {
    super();
    this.rows = rows;
    this.showCopy = showCopy;
    this.copyLabel = copyLabel;
  }
  toDOM() {
    const block = document.createElement("div");
    block.className = "git-diff-deleted-block";
    if (this.showCopy) {
      const button = document.createElement("button");
      button.className = "git-diff-copy-button";
      button.title = this.copyLabel;
      button.setAttribute("aria-label", this.copyLabel);
      (0, import_obsidian.setIcon)(button, "copy");
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const text = this.rows.map((row) => row.text).join("\n");
        void navigator.clipboard
          .writeText(text)
          .then(() => {
            (0, import_obsidian.setIcon)(button, "check");
            setTimeout(
              () => (0, import_obsidian.setIcon)(button, "copy"),
              1200,
            );
          })
          .catch(() => {});
      });
      block.append(button);
    }
    for (const row of this.rows) {
      const line = document.createElement("div");
      line.className = "git-diff-deleted-row";
      const text = document.createElement("span");
      text.className = "git-diff-deleted-text";
      text.textContent = row.text;
      line.append(text);
      block.append(line);
    }
    return block;
  }
  ignoreEvent() {
    return true;
  }
};
var GitHunkEditorView = class {
  constructor(view, plugin) {
    this.view = view;
    this.plugin = plugin;
    this.markers = [];
    this.decorations = import_view.Decoration.none;
    this.diff = null;
    this.refreshVersion = 0;
    this.lastExternalNotice = 0;
    this.actionInFlight = false;
    this.scheduleRefresh = () => {
      if (this.refreshTimer) clearTimeout(this.refreshTimer);
      const version = ++this.refreshVersion;
      this.refreshTimer = setTimeout(() => void this.refresh(version), 280);
    };
    this.onClick = (event) => {
      const target =
        event.target instanceof Element
          ? event.target.closest("[data-action]")
          : null;
      if (!target || !this.diff) return;
      const marker = target.closest("[data-hunk-id]");
      const hunk = this.diff.hunks.find(
        (item) => item.id === marker?.dataset.hunkId,
      );
      if (!hunk) return;
      if (this.actionInFlight) return;
      event.preventDefault();
      event.stopPropagation();
      void this.runAction(target.dataset.action === "stage", hunk);
    };
    this.lastKnownText = normalizeText(view.state.doc.toString());
    this.scheduleRefresh();
    this.view.dom.addEventListener("click", this.onClick);
  }
  destroy() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (this.externalSyncTimer) clearTimeout(this.externalSyncTimer);
    this.view.dom.removeEventListener("click", this.onClick);
  }
  update(update) {
    if (update.docChanged) {
      this.refreshVersion++;
    }
    if (
      !update.docChanged &&
      update.transactions.some(
        (transaction) => transaction.effects.length === 0,
      )
    )
      this.scheduleRefresh();
  }
  refreshAfterSave() {
    this.scheduleRefresh();
  }
  async handleFileModified(file) {
    if (!this.plugin.isFileEnabled(file)) return;
    if (this.externalSyncTimer) clearTimeout(this.externalSyncTimer);
    this.externalSyncTimer = setTimeout(
      () => void this.syncExternalFile(file),
      EXTERNAL_SYNC_DELAY_MS,
    );
  }
  async syncExternalFile(file) {
    const diskText = await this.plugin.readFile(file);
    const normalizedDisk = normalizeText(diskText);
    const normalizedEditor = normalizeText(this.view.state.doc.toString());
    if (normalizedEditor === normalizedDisk) {
      this.lastKnownText = normalizedDisk;
      this.scheduleRefresh();
      return;
    }
    if (normalizedEditor !== this.lastKnownText) {
      const now = Date.now();
      if (now - this.lastExternalNotice > 3e3) {
        this.lastExternalNotice = now;
        new import_obsidian.Notice(
          "\u5075\u6E2C\u5230\u5916\u90E8\u8B8A\u66F4\uFF0C\u4E14\u76EE\u524D\u6709\u672A\u5132\u5B58\u5167\u5BB9\uFF0C\u5DF2\u66AB\u505C\u540C\u6B65\uFF1B\u8ACB\u5148\u8655\u7406\u76EE\u524D\u7DE8\u8F2F\u5167\u5BB9",
        );
      }
      return;
    }
    const scrollTop = this.view.scrollDOM.scrollTop;
    const scrollLeft = this.view.scrollDOM.scrollLeft;
    this.lastKnownText = normalizedDisk;
    this.view.dispatch({
      changes: { from: 0, to: this.view.state.doc.length, insert: diskText },
    });
    const restoreScroll = () => {
      this.view.scrollDOM.scrollTop = scrollTop;
      this.view.scrollDOM.scrollLeft = scrollLeft;
    };
    restoreScroll();
    requestAnimationFrame(restoreScroll);
    this.scheduleRefresh();
  }
  async refresh(version) {
    const file = this.plugin.fileForEditor(this.view);
    if (!file || !this.plugin.isFileEnabled(file)) {
      this.diff = null;
      this.markers = [];
      this.view.dispatch({
        effects: [setDiffDecorations.of(import_view.Decoration.none)],
      });
      return;
    }
    const filePath = file.path;
    const diff = await getGitDiff(this.plugin.vaultRoot, file);
    const currentFile = this.plugin.fileForEditor(this.view);
    if (version !== this.refreshVersion || currentFile?.path !== filePath)
      return;
    this.diff = diff;
    const hunks = this.diff?.hunks ?? [];
    this.markers = hunks.map((hunk) => {
      const line = Math.min(Math.max(hunk.line, 1), this.view.state.doc.lines);
      return {
        from: this.view.state.doc.line(line).from,
        to: this.view.state.doc.line(line).from,
        value: new HunkMarker(hunk, this.plugin.languageStrings()),
      };
    });
    const builder = new import_state.RangeSetBuilder();
    for (const hunk of hunks) {
      if (hunk.deletedRows.length > 0) {
        const position =
          hunk.newStart <= this.view.state.doc.lines
            ? this.view.state.doc.line(Math.max(1, hunk.newStart)).from
            : this.view.state.doc.length;
        builder.add(
          position,
          position,
          import_view.Decoration.widget({
            widget: new DeletedLinesWidget(
              hunk.deletedRows,
              this.plugin.settings.copyRemovedLines,
              this.plugin.languageStrings().copyRemovedLinesLabel,
            ),
            block: true,
            side: -1,
          }),
        );
      }
      for (const lineNumber of hunk.addedNewLines) {
        if (lineNumber > this.view.state.doc.lines) continue;
        const line = this.view.state.doc.line(Math.max(1, lineNumber));
        builder.add(
          line.from,
          line.from,
          import_view.Decoration.line({ class: "git-diff-added-line" }),
        );
      }
    }
    this.decorations = builder.finish();
    this.view.dispatch({ effects: [setDiffDecorations.of(this.decorations)] });
  }
  async runAction(stage, hunk) {
    if (this.actionInFlight) return;
    this.actionInFlight = true;
    try {
      const file = this.plugin.fileForEditor(this.view);
      if (!file) throw new Error(this.plugin.languageStrings().fileNotFound);
      const latestDiff = await getGitDiff(this.plugin.vaultRoot, file);
      const latestHunk = latestDiff?.hunks.find(
        (item) => item.id === hunk.id && item.patch === hunk.patch,
      );
      if (!latestDiff || !latestHunk)
        throw new Error(this.plugin.languageStrings().diffChanged);
      this.diff = latestDiff;
      if (stage)
        await stageHunk(this.plugin, this.view, file, latestDiff, latestHunk);
      else
        await discardHunk(this.plugin, this.view, file, latestDiff, latestHunk);
      new import_obsidian.Notice(
        stage
          ? this.plugin.languageStrings().stageSuccess
          : this.plugin.languageStrings().discardSuccess,
      );
      this.scheduleRefresh();
    } catch (error) {
      new import_obsidian.Notice(
        `${this.plugin.languageStrings().stageFailure}: ${error.message}`,
      );
      this.scheduleRefresh();
    } finally {
      this.actionInFlight = false;
    }
  }
};
var InlineGitHunksPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    this.vaultRoot = "";
    this.settings = DEFAULT_SETTINGS;
  }
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    const adapter = this.app.vault.adapter;
    if (!adapter.getBasePath) {
      new import_obsidian.Notice(this.languageStrings().desktopOnly);
      return;
    }
    const extension = import_view.ViewPlugin.define(
      (view) => new GitHunkEditorView(view, this),
    );
    this.vaultRoot = adapter.getBasePath();
    this.addSettingTab(new InlineGitHunksSettingTab(this.app, this));
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (!(file instanceof import_obsidian.TFile)) return;
        for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
          const view = leaf.view;
          if (view.file?.path !== file.path || !view.editor?.cm) continue;
          const editorView = view.editor.cm;
          const editorPlugin = editorView.plugin(extension);
          if (editorPlugin) void editorPlugin.handleFileModified(file);
        }
      }),
    );
    this.registerEditorExtension([
      diffDecorationField,
      extension,
      (0, import_view.gutter)({
        class: "git-hunk-gutter",
        markers: (view) =>
          import_state.RangeSet.of(view.plugin(extension)?.markers ?? []),
        initialSpacer: () =>
          new HunkMarker(
            {
              id: "spacer",
              kind: "modified",
              line: 1,
              oldStart: 1,
              oldCount: 1,
              newStart: 1,
              newCount: 1,
              oldText: "",
              newText: "",
              deletedRows: [],
              addedNewLines: [],
              patch: "",
            },
            this.languageStrings(),
          ),
      }),
    ]);
    this.addCommand({
      id: "refresh-current-hunks",
      name: this.languageStrings().refreshCommand,
      editorCallback: (_editor, view) => {
        const cm = view.editor.cm;
        cm.dispatch({ effects: [] });
      },
    });
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.refreshOpenEditors();
  }
  languageStrings() {
    return resolveLanguage(this.settings.language) === "zh-TW"
      ? TRADITIONAL_CHINESE
      : ENGLISH;
  }
  isFileEnabled(file) {
    const extensions = parseList(this.settings.extensions).map((value) =>
      value.toLowerCase().replace(/^\./, ""),
    );
    if (
      extensions.length > 0 &&
      !extensions.includes(file.extension.toLowerCase())
    )
      return false;
    const excludedFiles = parseList(this.settings.excludedFiles).map((value) =>
      value.replace(/\\/g, "/").replace(/^\/+/, ""),
    );
    if (excludedFiles.includes(file.path)) return false;
    const folders = parseList(this.settings.folders).map((value) =>
      value.replace(/\\/g, "/").replace(/^\/+|\/+$/g, ""),
    );
    if (this.settings.folderScope === "all" || folders.length === 0)
      return this.settings.folderScope !== "include";
    const inFolder = folders.some(
      (folder) => file.path === folder || file.path.startsWith(`${folder}/`),
    );
    return this.settings.folderScope === "include" ? inFolder : !inFolder;
  }
  refreshOpenEditors() {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const editorView = this.editorViewForLeaf(leaf);
      if (editorView) editorView.dispatch({ effects: [] });
    }
  }
  readFile(file) {
    return this.app.vault.adapter.read(file.path);
  }
  writeFile(file, text) {
    return this.app.vault.adapter.write(file.path, text);
  }
  fileForEditor(editorView) {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      if (this.editorViewForLeaf(leaf) === editorView) {
        return leaf.view.file ?? null;
      }
    }
    return null;
  }
  editorViewForLeaf(leaf) {
    const view = leaf.view;
    return view.editor?.cm ?? null;
  }
};
var InlineGitHunksSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const labels = this.plugin.languageStrings();
    this.containerEl.empty();
    this.containerEl.addClass("inline-git-hunks-settings");
    this.containerEl.createEl("h2", { text: "Inline Git Hunks" });
    new import_obsidian.Setting(this.containerEl)
      .setName(labels.languageName)
      .addDropdown((dropdown) =>
        dropdown
          .addOption("system", labels.systemLanguage)
          .addOption("en", labels.english)
          .addOption("zh-TW", labels.traditionalChinese)
          .setValue(this.plugin.settings.language)
          .onChange(async (value) => {
            this.plugin.settings.language = value;
            await this.plugin.saveSettings();
            this.display();
          }),
      );
    new import_obsidian.Setting(this.containerEl)
      .setName(labels.copyRemovedLinesName)
      .setDesc(labels.copyRemovedLinesDescription)
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.copyRemovedLines)
          .onChange(async (value) => {
            this.plugin.settings.copyRemovedLines = value;
            await this.plugin.saveSettings();
          }),
      );
    this.containerEl.createEl("h3", { text: labels.filesFoldersHeading });
    new import_obsidian.Setting(this.containerEl)
      .setName(labels.folderScopeName)
      .addDropdown((dropdown) =>
        dropdown
          .addOption("all", labels.allFiles)
          .addOption("include", labels.includeFolders)
          .addOption("exclude", labels.excludeFolders)
          .setValue(this.plugin.settings.folderScope)
          .onChange(async (value) => {
            this.plugin.settings.folderScope = value;
            await this.plugin.saveSettings();
            this.display();
          }),
      );
    this.renderListSection(
      labels.foldersName,
      labels.foldersDescription,
      this.plugin.settings.folders,
      labels.addFolderTitle,
      "novellist/",
      async (value) => {
        this.plugin.settings.folders = value;
        await this.plugin.saveSettings();
      },
    );
    this.renderListSection(
      labels.filesName,
      labels.filesDescription,
      this.plugin.settings.excludedFiles,
      labels.addFileTitle,
      "novellist/example.md",
      async (value) => {
        this.plugin.settings.excludedFiles = value;
        await this.plugin.saveSettings();
      },
    );
    this.renderListSection(
      labels.extensionsName,
      labels.extensionsDescription,
      this.plugin.settings.extensions,
      labels.addExtensionTitle,
      ".md",
      async (value) => {
        this.plugin.settings.extensions = value;
        await this.plugin.saveSettings();
      },
    );
  }
  renderListSection(
    name,
    description,
    rawValue,
    addTitle,
    placeholder,
    onChange,
  ) {
    const labels = this.plugin.languageStrings();
    const values = parseList(rawValue);
    new import_obsidian.Setting(this.containerEl)
      .setName(name)
      .setDesc(description)
      .addButton((button) => {
        button.setButtonText("+");
        button.buttonEl.addClass("inline-git-hunks-add-button");
        button.setTooltip(labels.addLabel);
        button.onClick(() =>
          new ListInputModal(
            this.app,
            addTitle,
            placeholder,
            labels.saveLabel,
            labels.cancelLabel,
            async (value) => {
              if (!value.trim() || values.includes(value.trim())) return;
              await onChange([...values, value.trim()].join("\n"));
              this.display();
            },
          ).open(),
        );
      });
    const list = this.containerEl.createDiv({ cls: "inline-git-hunks-list" });
    for (const value of values) {
      new import_obsidian.Setting(list)
        .setClass("inline-git-hunks-list-setting")
        .setName(value)
        .addButton((button) => {
          button.setButtonText("\u2212");
          button.buttonEl.addClass("inline-git-hunks-remove-button");
          button.setTooltip(labels.removeLabel);
          button.onClick(async () => {
            await onChange(values.filter((item) => item !== value).join("\n"));
            this.display();
          });
        });
    }
  }
};
var ListInputModal = class extends import_obsidian.Modal {
  constructor(app, title, placeholder, saveLabel, cancelLabel, onSave) {
    super(app);
    this.title = title;
    this.placeholder = placeholder;
    this.saveLabel = saveLabel;
    this.cancelLabel = cancelLabel;
    this.onSave = onSave;
  }
  onOpen() {
    this.titleEl.setText(this.title);
    let value = "";
    new import_obsidian.Setting(this.contentEl)
      .setName(this.placeholder)
      .addText((text) =>
        text.setPlaceholder(this.placeholder).onChange((nextValue) => {
          value = nextValue;
        }),
      );
    new import_obsidian.Setting(this.contentEl)
      .addButton((button) =>
        button
          .setButtonText(this.saveLabel)
          .setCta()
          .onClick(async () => {
            await this.onSave(value);
            this.close();
          }),
      )
      .addButton((button) =>
        button.setButtonText(this.cancelLabel).onClick(() => this.close()),
      );
  }
};
function normalizeText(text) {
  return text.replace(/\r\n/g, "\n");
}
function parseList(value) {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}
