import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs";

const server = new McpServer({
  name: "regex-search-server",
  version: "1.0.0",
});

// Create the handler separately so we can test it
const regexHandler = async ({ filePath, pattern }) => {
  const content = fs.readFileSync(filePath, "utf-8");
  const regex = new RegExp(pattern);
  const lines = content.split("\n");

  const matches = [];

  lines.forEach((line, index) => {
    if (regex.test(line)) {
      matches.push({
        line: index + 1,
        text: line.trim(),
      });
    }
  });

  return { matches };
};

// Register the tool
server.registerTool(
  "regex_search",
  {
    title: "Regex File Search",
    description: "Search a file using regex and return matching line numbers",
    inputSchema: z.object({
      filePath: z.string(),
      pattern: z.string(),
    }),
    handler: regexHandler,
  }
);

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);

console.error("✅ MCP Regex Server running successfully");

// --- Self-test by calling the handler directly ---
const result = await regexHandler({
  filePath: "/Users/khushi/Desktop/AppsforBharat-Week1/mcp-regex-server/server.js",
  pattern: "import",
});

console.log("Self-test result:", result);


/*

Output:

✅ MCP Regex Server running successfully
Self-test result: {
  matches: [
    {
      line: 1,
      text: 'import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";'
    },
    {
      line: 2,
      text: 'import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";'
    },
    { line: 3, text: 'import { z } from "zod";' },
    { line: 4, text: 'import fs from "fs";' },
    { line: 54, text: 'pattern: "import",' }
  ]
}

*/