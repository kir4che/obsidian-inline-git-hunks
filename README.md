# Inline Git Hunks

Inline Git diff for Obsidian Markdown editors.

Inline Git Hunks displays working-tree changes directly in the Obsidian editor, without opening a split diff view. Each change hunk provides actions to stage or restore that specific change.

## Features

- Show added and deleted text inline.
- Stage an individual hunk with the `+` button.
- Restore an individual hunk with the undo button.
- Follow Git's line-based diff behavior.
- Detect external edits, including changes made by AI coding agents.
- Synchronize safe external changes after a short debounce.
- Choose System, English, or Traditional Chinese for the interface.

## Display scope

Open the plugin settings to choose the interface language, file extensions, folder scope, and excluded files. Folder and file paths are relative to the vault and can be added or removed from the settings lists. The folder scope can show all matching files, include only the listed folders, or exclude the listed folders.

## Requirements

- Obsidian Desktop.
- Git installed and available on the system path.
- The vault must be inside a Git repository.

This plugin is desktop-only because it uses the local Git command line. It modifies the repository index when staging a hunk and writes the current Markdown file when restoring a hunk.

## Privacy and data handling

- No account or paid service is required.
- The plugin does not send notes, vault content, Git history, or settings to an external server.
- The plugin does not include telemetry, advertising, or remote code loading.
- Git commands run locally on your computer.
- The plugin reads the active Markdown file and its Git diff, and may update the Git index when you stage a hunk.
- Restoring a hunk writes the selected change back to the current Markdown file. Review your changes and keep normal backups before using restore actions.
- The plugin does not access files outside the vault unless Git itself resolves paths from the repository.

## Installation

### Community beta testing

Install the plugin with BRAT using the GitHub repository URL, or install the release files manually into:

`.obsidian/plugins/inline-git-hunks/`

The plugin files are `main.js`, `manifest.json`, and `styles.css`.

## Development

```bash
npm install
npm run test:ops
npm run build
```

## Safety behavior

Before staging or restoring a hunk, the plugin verifies that the editor, disk file, and expected hunk content still match. If an external change conflicts with the current edit, the operation is stopped instead of overwriting the content.

## License

MIT. See [LICENSE](./LICENSE).

## Support

If you enjoy this project, you can buy me a cup of milk tea ヾ(_´∀`_)ﾉ

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/kir4che)
