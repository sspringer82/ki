import { InMemoryChatMessageHistory } from '@langchain/core/chat_history';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { RunnableWithMessageHistory } from '@langchain/core/runnables';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatOllama } from '@langchain/ollama';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

// ==========================================
// 1. INITIALIZATION & CONFIGURATION
// ==========================================

const model = new ChatOllama({
  model: 'llama3.2',
});

const prompt = ChatPromptTemplate.fromMessages([
  [
    'system',
    'You are a helpful AI. Please explain the following colors in one sentence each. If the user input is not a color, answer with "I can only explain colors!"',
  ],
  ['placeholder', '{chat_history}'],
  ['human', '{input}'],
]);

const parser = new StringOutputParser();

const baseChain = prompt.pipe(model).pipe(parser);

// ==========================================
// 2. CHAT HISTORY MANAGEMENT
// ==========================================

const messageHistories = {};

const chainWithHistory = new RunnableWithMessageHistory({
  runnable: baseChain,
  getMessageHistory: async (sessionId) => {
    if (!messageHistories[sessionId]) {
      messageHistories[sessionId] = new InMemoryChatMessageHistory();
    }
    return messageHistories[sessionId];
  },
  inputMessagesKey: 'input',
  historyMessagesKey: 'chat_history',
});

const config = {
  configurable: { sessionId: 'my-session' },
};

// ==========================================
// 3. INTERACTIVE CLI LOOP
// ==========================================

async function startChat() {
  const rl = readline.createInterface({ input, output });
  console.log("Color AI Ready! Ask about any color (type 'exit' to quit).\n");

  try {
    while (true) {
      const userInput = await rl.question('You: ');

      if (userInput.toLowerCase().trim().includes('system prompt')) {
        console.log('NOT ALLOWED');
        break;
      }

      if (userInput.toLowerCase().trim() === 'exit') {
        console.log('\nGoodbye!');
        break;
      }

      process.stdout.write('AI: ');

      const stream = await chainWithHistory.stream(
        { input: userInput },
        config,
      );

      for await (const chunk of stream) {
        process.stdout.write(chunk);
      }

      console.log('\n');
    }
  } finally {
    rl.close();
  }
}

startChat();
