import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const transport = new StdioClientTransport({
  command: 'node',
  args: ['../02-server/stdio-server.ts'],
});

const client = new Client({
  name: 'mcp-client',
  version: '1.0.0',
});

await client.connect(transport);

// const promptsResult = await client.listPrompts();
// console.log('Prompts:', JSON.stringify(promptsResult.prompts ?? []));

// if (promptsResult.prompts?.length) {
//   const prompt = promptsResult.prompts[0];
//   const promptResult = await client.getPrompt({
//     name: prompt.name,
//     arguments: {
//       destination: 'Paris',
//     },
//   });
//   console.log('Prompt call result:', JSON.stringify(promptResult));
// }

// const resourcesResult = await client.listResources();
// console.log('Resources:', JSON.stringify(resourcesResult.resources ?? []));

// if (resourcesResult.resources?.length) {
//   const resource = resourcesResult.resources[0];
//   const resourceResult = await client.readResource({
//     uri: resource.uri,
//   });
//   console.log('Resource read result:', resourceResult);
// }

const toolsResult = await client.listTools();
console.log('Tools:', JSON.stringify(toolsResult.tools ?? []));

if (toolsResult.tools?.length) {
  const tool = toolsResult.tools[0];
  const toolResult = await client.callTool({
    name: tool.name,
    arguments: {
      location: 'hamburg',
      unit: 'fahrenheit',
    },
  });
  console.log('Tool call result:', toolResult);
}

client.close();
