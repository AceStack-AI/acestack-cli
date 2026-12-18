# Use a coding agent in a repository exercise

Start a pinned exercise and run `acestack interview status --dir /absolute/path/to/checkout`. Use `command -v acestack` to find the CLI executable. Give the coding client the executable path and the checkout directory so the MCP server can run outside your interactive shell.

MCP can read the brief, diff and report for this checkout. Run `acestack interview check --dir /absolute/path/to/checkout --allow-local-code` yourself after reviewing your code. Run `submit` and `sync` from the CLI when ready to send the chosen evidence. Enter pairing codes at the CLI prompt.

## Codex

```sh
codex mcp add acestack -- /absolute/path/to/acestack mcp --dir /absolute/path/to/checkout
codex mcp get acestack
```

Restart Codex if it is open. Use `/mcp` to check the connection. Ask Codex to use `get_requirements` for the pinned brief. [Codex MCP documentation](https://developers.openai.com/codex/mcp)

## Claude Code

Run this from the exercise directory. Local scope stores the setup for this project in your Claude Code configuration.

```sh
claude mcp add --transport stdio --scope local acestack -- /absolute/path/to/acestack mcp --dir /absolute/path/to/checkout
claude mcp get acestack
```

Open Claude Code in the checkout and use `/mcp` to check the connection. [Claude Code MCP documentation](https://code.claude.com/docs/en/mcp)

## Cursor

Open the checkout in the local editor. Add this server to your MCP settings or to a local `.cursor/mcp.json` in the checkout. Review the command and enable the server when prompted.

```json
{
  "mcpServers": {
    "acestack": {
      "command": "/absolute/path/to/acestack",
      "args": ["mcp", "--dir", "/absolute/path/to/checkout"]
    }
  }
}
```

Use an editor chat in this checkout to read the brief through `get_requirements`. [Cursor local MCP setup](https://cursor.com/guides/coding-agent-mcp)

## If the client cannot open the server

Run `acestack doctor` and `acestack interview status` for the same directory first. Check the CLI and checkout paths, then reconnect the client. For a client that cannot find Node, replace the configured command with the absolute Node executable and put the absolute path to the CLI entry point before the other arguments. Check or submit through the CLI if the MCP client needs further setup.
