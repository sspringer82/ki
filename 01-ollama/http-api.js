async function ask(prompt) {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3.2:3b',
      prompt: prompt,
      stream: false,
    }),
  });

  return response.json();
}

const data = await ask('What is the capital of France?');
console.log(data.response);
const data2 = await ask(
  'User: What is the capital of France? AI: The capital of France is Paris. User: Germany?',
);
console.log(data2.response);
