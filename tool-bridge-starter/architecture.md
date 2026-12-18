# Architecture

A Node stdio transport reads one JSON-RPC message per input line and writes responses on stdout. The dispatcher owns initialize, tool discovery and call semantics. The fixture catalog has two release notes and performs no external operations. See [MCP tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) and [stdio transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports).
