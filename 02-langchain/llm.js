import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { ChatOllama } from '@langchain/ollama';

// ==========================================
// 1. INITIALIZATION & CONFIGURATION
// ==========================================

const prompt = ChatPromptTemplate.fromMessages([
  [
    'system',
    'You are a helpful assistant that translates text into a specified language. Generate only the translation without any additional text.',
  ],
  ['user', 'Translate the following into {language}: {text}'],
]);

const model = new ChatOllama({
  model: 'llama3.2:3b',
  temperature: 0.2,
});

const parser = new StringOutputParser();

// ==========================================
// 2. CHAIN CREATION
// ==========================================

const llmChain = await prompt.pipe(model).pipe(parser);

// ==========================================
// 3. CHAIN EXECUTION
// ==========================================

const result = await llmChain.invoke({
  language: 'german',
  text: 'Hello, how are you?',
});

console.log(result);
