import {
  App,
  getLanguage,
  Modal,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  TFile,
  WorkspaceLeaf,
  setIcon,
} from "obsidian";
import {
  Range,
  RangeSet,
  RangeSetBuilder,
  StateEffect,
  StateField,
} from "@codemirror/state";
import {
  Decoration,
  DecorationSet,
  EditorView,
  GutterMarker,
  ViewPlugin,
  ViewUpdate,
  WidgetType,
  gutter,
} from "@codemirror/view";
import {
  hunkReachesEndOfFile,
  replaceExactLines,
  splitText,
} from "./hunk-ops";

declare const require: (moduleName: string) => any;

type HunkKind = "added" | "deleted" | "modified";
type LanguageSetting = "system" | "en" | "zh-TW";
type FolderScope = "all" | "include" | "exclude";

interface InlineGitHunksSettings {
  language: LanguageSetting;
  copyRemovedLines: boolean;
  folderScope: FolderScope;
  folders: string;
  excludedFiles: string;
  extensions: string;
}

interface LanguageStrings {
  stage: string;
  discard: string;
  fileNotFound: string;
  externalChanged: string;
  diffChanged: string;
  stageSuccess: string;
  discardSuccess: string;
  stageFailure: string;
  desktopOnly: string;
  refreshCommand: string;
  scopeHeading: string;
  filesFoldersHeading: string;
  folderScopeName: string;
  allFiles: string;
  includeFolders: string;
  excludeFolders: string;
  foldersName: string;
  foldersDescription: string;
  extensionsName: string;
  extensionsDescription: string;
  filesName: string;
  filesDescription: string;
  addFolderTitle: string;
  addFileTitle: string;
  addExtensionTitle: string;
  addLabel: string;
  removeLabel: string;
  emptyList: string;
  saveLabel: string;
  cancelLabel: string;
  settingsHeading: string;
  languageName: string;
  systemLanguage: string;
  english: string;
  traditionalChinese: string;
  copyRemovedLinesName: string;
  copyRemovedLinesDescription: string;
  copyRemovedLinesLabel: string;
}

const DEFAULT_SETTINGS: InlineGitHunksSettings = {
  language: "system",
  copyRemovedLines: true,
  folderScope: "all",
  folders: "",
  excludedFiles: "",
  extensions: ".md",
};

const ENGLISH: LanguageStrings = {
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

const TRADITIONAL_CHINESE: LanguageStrings = {
  stage: "暫存此變更",
  discard: "復原此變更",
  fileNotFound: "找不到目前編輯中的檔案",
  externalChanged:
    "偵測到外部變更，且目前有未儲存內容，已暫停同步；請先處理目前編輯內容",
  diffChanged: "內容已變更，請先重新整理 diff 後再試",
  stageSuccess: "已暫存此變更",
  discardSuccess: "已復原此變更",
  stageFailure: "Git 變更未套用",
  desktopOnly: "Inline Git Hunks 需要 Obsidian Desktop",
  refreshCommand: "重新整理 Git hunk 標記",
  scopeHeading: "顯示範圍",
  filesFoldersHeading: "檔案與資料夾",
  folderScopeName: "資料夾範圍",
  allFiles: "所有符合條件的檔案",
  includeFolders: "只顯示指定資料夾",
  excludeFolders: "排除指定資料夾",
  foldersName: "資料夾",
  foldersDescription: "輸入 vault 相對路徑，每行一個。例如：novellist/。",
  extensionsName: "副檔名",
  extensionsDescription: "用逗號或換行分隔。例如：.md",
  filesName: "要排除的檔案",
  filesDescription: "輸入不希望顯示 Git 變更的 vault 相對檔案路徑",
  addFolderTitle: "新增資料夾",
  addFileTitle: "新增要排除的檔案",
  addExtensionTitle: "新增檔案副檔名",
  addLabel: "新增",
  removeLabel: "移除",
  emptyList: "目前沒有項目。",
  saveLabel: "儲存",
  cancelLabel: "取消",
  settingsHeading: "語言",
  languageName: "介面語言",
  systemLanguage: "根據系統",
  english: "英文",
  traditionalChinese: "繁體中文",
  copyRemovedLinesName: "複製移除內容按鈕",
  copyRemovedLinesDescription: "在移除區域右上角顯示複製按鈕。",
  copyRemovedLinesLabel: "複製移除內容",
};

function resolveLanguage(setting: LanguageSetting): "en" | "zh-TW" {
  if (setting === "en") return "en";
  if (setting === "zh-TW") return "zh-TW";
  return /^(zh|中文)/i.test(getLanguage()) ? "zh-TW" : "en";
}

interface GitHunk {
  id: string;
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  kind: HunkKind;
  line: number;
  oldText: string;
  newText: string;
  deletedRows: Array<{ line: number; text: string }>;
  addedNewLines: number[];
  patch: string;
}

interface GitDiff {
  repoRoot: string;
  relativePath: string;
  hunks: GitHunk[];
}

const EXTERNAL_SYNC_DELAY_MS = 350;

const { spawn, execFile } = require("child_process") as {
  spawn: (
    command: string,
    args: string[],
    options: Record<string, unknown>,
  ) => any;
  execFile: (
    command: string,
    args: string[],
    options: Record<string, unknown>,
    callback: (error: Error | null, stdout: string) => void,
  ) => void;
};

const setDiffDecorations = StateEffect.define<DecorationSet>();
const diffDecorationField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = value.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (effect.is(setDiffDecorations)) next = effect.value;
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

function runGit(repoRoot: string, args: string[]): Promise<string> {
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

function runGitInput(
  repoRoot: string,
  args: string[],
  input: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("git", args, {
      cwd: repoRoot,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code: number) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `git apply exited with ${code}`));
    });
    child.stdin.end(input);
  });
}

async function stageHunk(
  plugin: InlineGitHunksPlugin,
  view: EditorView,
  file: TFile,
  diff: GitDiff,
  hunk: GitHunk,
): Promise<void> {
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
    reachesEndOfFile ? worktreeLines.trailingNewline : undefined,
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

async function discardHunk(
  plugin: InlineGitHunksPlugin,
  view: EditorView,
  file: TFile,
  diff: GitDiff,
  hunk: GitHunk,
): Promise<void> {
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
      position < currentDoc.length ? `${hunk.oldText}\n` : hunk.oldText;
    view.dispatch({ changes: { from: position, to: position, insert } });
  }
  await plugin.writeFile(file, nextWorktreeText);
  restoreScroll();
  requestAnimationFrame(restoreScroll);
}

function parseDiff(output: string): GitHunk[] {
  const lines = output.split("\n");
  const firstHunk = lines.findIndex((line) => line.startsWith("@@ "));
  if (firstHunk < 0) return [];
  const prefix = lines.slice(0, firstHunk).join("\n") + "\n";
  const hunks: GitHunk[] = [];
  let currentStart = -1;
  for (let index = firstHunk; index <= lines.length; index++) {
    if (index < lines.length && lines[index].startsWith("@@ ")) {
      if (currentStart >= 0) addHunk(lines.slice(currentStart, index));
      currentStart = index;
    }
  }
  if (currentStart >= 0) addHunk(lines.slice(currentStart));
  return hunks;

  function addHunk(hunkLines: string[]) {
    const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(
      hunkLines[0],
    );
    if (!match) return;
    const oldStart = Number(match[1]);
    const oldCount = Number(match[2] ?? 1);
    const newStart = Number(match[3]);
    const newCount = Number(match[4] ?? 1);
    const kind: HunkKind =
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
    const deletedRows: Array<{ line: number; text: string }> = [];
    const addedNewLines: number[] = [];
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

async function getGitDiff(
  vaultRoot: string,
  file: TFile,
): Promise<GitDiff | null> {
  const absolutePath = `${vaultRoot}/${file.path}`;
  let repoRoot: string;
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

class HunkMarker extends GutterMarker {
  constructor(
    private readonly hunk: GitHunk,
    private readonly labels: LanguageStrings = ENGLISH,
  ) {
    super();
  }

  toDOM(): HTMLElement {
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
    setIcon(stage, "plus");
    const discard = document.createElement("button");
    discard.className = "git-hunk-discard";
    discard.dataset.action = "discard";
    discard.title = this.labels.discard;
    discard.setAttribute("aria-label", this.labels.discard);
    setIcon(discard, "undo-2");
    wrapper.append(discard, stage);
    return wrapper;
  }
}

class DeletedLinesWidget extends WidgetType {
  constructor(
    private readonly rows: Array<{ line: number; text: string }>,
    private readonly showCopy: boolean,
    private readonly copyLabel: string,
  ) {
    super();
  }

  toDOM(): HTMLElement {
    const block = document.createElement("div");
    block.className = "git-diff-deleted-block";
    if (this.showCopy) {
      const button = document.createElement("button");
      button.className = "git-diff-copy-button";
      button.title = this.copyLabel;
      button.setAttribute("aria-label", this.copyLabel);
      setIcon(button, "copy");
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const text = this.rows.map((row) => row.text).join("\n");
        void navigator.clipboard
          .writeText(text)
          .then(() => {
            setIcon(button, "check");
            setTimeout(() => setIcon(button, "copy"), 1200);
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
}

class GitHunkEditorView {
  markers: Range<GutterMarker>[] = [];
  decorations: DecorationSet = Decoration.none;
  private refreshTimer: ReturnType<typeof setTimeout> | undefined;
  private externalSyncTimer: ReturnType<typeof setTimeout> | undefined;
  private diff: GitDiff | null = null;
  private refreshVersion = 0;
  private lastExternalNotice = 0;
  private actionInFlight = false;
  private lastKnownText: string;

  constructor(
    private readonly view: EditorView,
    private readonly plugin: InlineGitHunksPlugin,
  ) {
    this.lastKnownText = normalizeText(view.state.doc.toString());
    this.scheduleRefresh();
    this.view.dom.addEventListener("click", this.onClick);
  }

  destroy() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (this.externalSyncTimer) clearTimeout(this.externalSyncTimer);
    this.view.dom.removeEventListener("click", this.onClick);
  }

  update(update: ViewUpdate) {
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

  async handleFileModified(file: TFile) {
    if (!this.plugin.isFileEnabled(file)) return;
    if (this.externalSyncTimer) clearTimeout(this.externalSyncTimer);
    this.externalSyncTimer = setTimeout(
      () => void this.syncExternalFile(file),
      EXTERNAL_SYNC_DELAY_MS,
    );
  }

  private async syncExternalFile(file: TFile) {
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
      if (now - this.lastExternalNotice > 3000) {
        this.lastExternalNotice = now;
        new Notice(
          "偵測到外部變更，且目前有未儲存內容，已暫停同步；請先處理目前編輯內容",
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

  private scheduleRefresh = () => {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    const version = ++this.refreshVersion;
    this.refreshTimer = setTimeout(() => void this.refresh(version), 280);
  };

  private async refresh(version: number) {
    const file = this.plugin.fileForEditor(this.view);
    if (!file || !this.plugin.isFileEnabled(file)) {
      this.diff = null;
      this.markers = [];
      this.view.dispatch({ effects: [setDiffDecorations.of(Decoration.none)] });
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
    const builder = new RangeSetBuilder<Decoration>();
    for (const hunk of hunks) {
      if (hunk.deletedRows.length > 0) {
        const position =
          hunk.newStart <= this.view.state.doc.lines
            ? this.view.state.doc.line(Math.max(1, hunk.newStart)).from
            : this.view.state.doc.length;
        builder.add(
          position,
          position,
          Decoration.widget({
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
          Decoration.line({ class: "git-diff-added-line" }),
        );
      }
    }
    this.decorations = builder.finish();
    this.view.dispatch({ effects: [setDiffDecorations.of(this.decorations)] });
  }

  private onClick = (event: MouseEvent) => {
    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-action]")
        : null;
    if (!target || !this.diff) return;
    const marker = target.closest<HTMLElement>("[data-hunk-id]");
    const hunk = this.diff.hunks.find(
      (item) => item.id === marker?.dataset.hunkId,
    );
    if (!hunk) return;
    if (this.actionInFlight) return;
    event.preventDefault();
    event.stopPropagation();
    void this.runAction(target.dataset.action === "stage", hunk);
  };

  private async runAction(stage: boolean, hunk: GitHunk) {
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
      new Notice(
        stage
          ? this.plugin.languageStrings().stageSuccess
          : this.plugin.languageStrings().discardSuccess,
      );
      this.scheduleRefresh();
    } catch (error) {
      new Notice(
        `${this.plugin.languageStrings().stageFailure}: ${(error as Error).message}`,
      );
      this.scheduleRefresh();
    } finally {
      this.actionInFlight = false;
    }
  }
}

export default class InlineGitHunksPlugin extends Plugin {
  vaultRoot = "";
  settings: InlineGitHunksSettings = DEFAULT_SETTINGS;

  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    const adapter = this.app.vault.adapter as typeof this.app.vault.adapter & {
      getBasePath?: () => string;
    };
    if (!adapter.getBasePath) {
      new Notice(this.languageStrings().desktopOnly);
      return;
    }
    const extension = ViewPlugin.define(
      (view) => new GitHunkEditorView(view, this),
    );
    this.vaultRoot = adapter.getBasePath();
    this.addSettingTab(new InlineGitHunksSettingTab(this.app, this));
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (!(file instanceof TFile)) return;
        for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
          const view = leaf.view as {
            file?: TFile;
            editor?: { cm?: EditorView };
          };
          if (view.file?.path !== file.path || !view.editor?.cm) continue;
          const editorView = view.editor.cm;
          const editorPlugin = editorView.plugin(
            extension,
          ) as GitHunkEditorView | null;
          if (editorPlugin) void editorPlugin.handleFileModified(file);
        }
      }),
    );
    this.registerEditorExtension([
      diffDecorationField,
      extension,
      gutter({
        class: "git-hunk-gutter",
        markers: (view) => RangeSet.of(view.plugin(extension)?.markers ?? []),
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
        // @ts-expect-error Obsidian's public type does not expose the CM6 view.
        const cm = view.editor.cm as EditorView;
        cm.dispatch({ effects: [] });
      },
    });
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.refreshOpenEditors();
  }

  languageStrings(): LanguageStrings {
    return resolveLanguage(this.settings.language) === "zh-TW"
      ? TRADITIONAL_CHINESE
      : ENGLISH;
  }

  isFileEnabled(file: TFile): boolean {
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

  private refreshOpenEditors(): void {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const editorView = this.editorViewForLeaf(leaf);
      if (editorView) editorView.dispatch({ effects: [] });
    }
  }

  readFile(file: TFile): Promise<string> {
    return this.app.vault.adapter.read(file.path);
  }

  writeFile(file: TFile, text: string): Promise<void> {
    return this.app.vault.adapter.write(file.path, text);
  }

  fileForEditor(editorView: EditorView): TFile | null {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      if (this.editorViewForLeaf(leaf) === editorView) {
        return (leaf.view as unknown as { file?: TFile }).file ?? null;
      }
    }
    return null;
  }

  private editorViewForLeaf(leaf: WorkspaceLeaf): EditorView | null {
    const view = leaf.view as { editor?: { cm?: EditorView } };
    return view.editor?.cm ?? null;
  }
}

class InlineGitHunksSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private readonly plugin: InlineGitHunksPlugin,
  ) {
    super(app, plugin);
  }

  display(): void {
    const labels = this.plugin.languageStrings();
    this.containerEl.empty();
    this.containerEl.addClass("inline-git-hunks-settings");
    this.containerEl.createEl("h2", { text: "Inline Git Hunks" });
    new Setting(this.containerEl)
      .setName(labels.languageName)
      .addDropdown((dropdown) =>
        dropdown
          .addOption("system", labels.systemLanguage)
          .addOption("en", labels.english)
          .addOption("zh-TW", labels.traditionalChinese)
          .setValue(this.plugin.settings.language)
          .onChange(async (value) => {
            this.plugin.settings.language = value as LanguageSetting;
            await this.plugin.saveSettings();
            this.display();
          }),
      );
    new Setting(this.containerEl)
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
    new Setting(this.containerEl)
      .setName(labels.folderScopeName)
      .addDropdown((dropdown) =>
        dropdown
          .addOption("all", labels.allFiles)
          .addOption("include", labels.includeFolders)
          .addOption("exclude", labels.excludeFolders)
          .setValue(this.plugin.settings.folderScope)
          .onChange(async (value) => {
            this.plugin.settings.folderScope = value as FolderScope;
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

  private renderListSection(
    name: string,
    description: string,
    rawValue: string,
    addTitle: string,
    placeholder: string,
    onChange: (value: string) => Promise<void>,
  ): void {
    const labels = this.plugin.languageStrings();
    const values = parseList(rawValue);
    new Setting(this.containerEl)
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
      new Setting(list)
        .setClass("inline-git-hunks-list-setting")
        .setName(value)
        .addButton((button) => {
          button.setButtonText("−");
          button.buttonEl.addClass("inline-git-hunks-remove-button");
          button.setTooltip(labels.removeLabel);
          button.onClick(async () => {
            await onChange(values.filter((item) => item !== value).join("\n"));
            this.display();
          });
        });
    }
  }
}

class ListInputModal extends Modal {
  constructor(
    app: App,
    private readonly title: string,
    private readonly placeholder: string,
    private readonly saveLabel: string,
    private readonly cancelLabel: string,
    private readonly onSave: (value: string) => Promise<void>,
  ) {
    super(app);
  }

  onOpen(): void {
    this.titleEl.setText(this.title);
    let value = "";
    new Setting(this.contentEl).setName(this.placeholder).addText((text) =>
      text.setPlaceholder(this.placeholder).onChange((nextValue) => {
        value = nextValue;
      }),
    );
    new Setting(this.contentEl)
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
}

function normalizeText(text: string): string {
  return text.replace(/\r\n/g, "\n");
}

function parseList(value: string): string[] {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}
