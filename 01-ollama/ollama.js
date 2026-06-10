import ollama from 'ollama';

const response = await ollama.chat({
  model: 'llama3.2:3b',
  messages: [
    {
      role: 'system',
      content:
        'You are a helpful assistant. You always answer precise and compact. If you are asked for a color describe it in just one sentence.',
    },
    { role: 'user', content: 'Was bedeutet die Farbe blau?' },
    {
      role: 'assistant',
      content:
        'Blau ist eine kühle, beruhigende Farbe mit einer Mischung aus Grün und Violett.',
    },
    { role: 'user', content: 'wassn rot?' },
  ],
  stream: true,
});

for await (const chunk of response) {
  process.stdout.write(chunk.message.content);
}
