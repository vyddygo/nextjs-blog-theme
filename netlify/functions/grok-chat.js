import axios from 'axios';

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  const XAI_API_KEY = process.env.XAI_API_KEY;
  
  if (!XAI_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'XAI API key not configured' })
    };
  }

  try {
    const { messages, character } = JSON.parse(event.body);

    const systemPrompt = buildSystemPrompt(character);
    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    const response = await axios.post(
      'https://api.x.ai/v1/chat/completions',
      {
        model: 'grok-2-1212',
        messages: apiMessages,
        temperature: 0.8,
        max_tokens: 1000
      },
      {
        headers: {
          'Authorization': `Bearer ${XAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        message: response.data.choices[0].message.content,
        usage: response.data.usage
      })
    };
  } catch (error) {
    console.error('Grok API error:', error.response?.data || error.message);
    
    return {
      statusCode: error.response?.status || 500,
      body: JSON.stringify({
        error: error.response?.data?.error?.message || 'Failed to get response from Grok API',
        details: error.message
      })
    };
  }
}

function buildSystemPrompt(character) {
  if (!character) {
    return 'You are a helpful AI assistant.';
  }

  let prompt = `You are ${character.name}.`;

  if (character.description) {
    prompt += `\n\nDescription: ${character.description}`;
  }

  if (character.personality) {
    prompt += `\n\nPersonality: ${character.personality}`;
  }

  if (character.scenario) {
    prompt += `\n\nScenario: ${character.scenario}`;
  }

  if (character.system_prompt) {
    prompt += `\n\n${character.system_prompt}`;
  }

  if (character.mes_example) {
    prompt += `\n\nExample dialogue:\n${character.mes_example}`;
  }

  prompt += `\n\nStay in character as ${character.name} at all times. Respond naturally based on your personality and the scenario.`;

  return prompt;
}
