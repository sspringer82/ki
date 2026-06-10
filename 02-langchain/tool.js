import ollama from 'ollama';

const model = 'gemma4:12b';

function getWeatherForCity({ city }) {
  const weatherMap = {
    Berlin: 'Sunny 10°C',
    'New York': 'Cloudy 14°C',
    'Los Angeles': 'Rainy 16°C',
  };
  return weatherMap[city] || 'Unknown';
}

const availableTools = {
  get_weather_for_city: getWeatherForCity,
};

const tools = [
  {
    type: 'function',
    function: {
      name: 'get_weather_for_city',
      description: 'Get the current weather for a given city name',
      parameters: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description:
              'The city to get the weather for (e.g., Berlin, New York)',
          },
        },
        required: ['city'],
      },
    },
  },
];

async function main() {
  const messages = [
    {
      role: 'system',
      content:
        'You are a helpful AI that can use a weather service. Answer the user question using the tool response. If the tool returns "Unknown", tell the user "I don\'t know".',
    },
    {
      role: 'user',
      content: 'What is the current weather in New York?',
    },
  ];

  console.log(`User: ${messages[1].content}\n`);

  const firstResponse = await ollama.chat({
    model,
    messages: messages,
    tools: tools,
  });

  messages.push(firstResponse.message);

  const toolCalls = firstResponse.message.tool_calls;

  if (toolCalls && toolCalls.length > 0) {
    console.log(`LLM decided to call ${toolCalls.length} tool(s)...`);

    for (const tool of toolCalls) {
      const toolName = tool.function.name;
      const toolArgs = tool.function.arguments;

      const functionToCall = availableTools[toolName];

      if (functionToCall) {
        console.log(`Executing [${toolName}] with args:`, toolArgs);
        const result = functionToCall(toolArgs);

        messages.push({
          role: 'tool',
          content: result,
        });
      }
    }

    console.log('\n Generating final answer based on tool data...');

    const finalResponse = await ollama.chat({
      model,
      messages: messages,
    });

    console.log(`\n AI: ${finalResponse.message.content}`);
  } else {
    console.log(`\n AI: ${firstResponse.message.content}`);
  }
}

main().catch(console.error);
