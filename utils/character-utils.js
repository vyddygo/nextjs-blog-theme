import { Base64 } from 'js-base64';

export function parseCharacterCard(file, content) {
  try {
    let data;
    
    if (typeof content === 'string') {
      try {
        data = JSON.parse(content);
      } catch {
        data = JSON.parse(Base64.decode(content));
      }
    } else {
      data = content;
    }

    const card = {
      name: data.name || data.char_name || 'Unknown',
      description: data.description || data.char_persona || '',
      personality: data.personality || data.char_personality || '',
      scenario: data.scenario || data.world_scenario || '',
      first_mes: data.first_mes || data.char_greeting || 'Hello!',
      mes_example: data.mes_example || data.example_dialogue || '',
      avatar: data.avatar || null,
      tags: data.tags || [],
      creator: data.creator || data.creator_notes || '',
      character_version: data.character_version || '1.0',
      alternate_greetings: data.alternate_greetings || [],
      system_prompt: data.system_prompt || '',
      post_history_instructions: data.post_history_instructions || '',
      extensions: data.extensions || {},
      gallery: Array.isArray(data.gallery) ? data.gallery.slice(0, 15) : [],
    };

    return card;
  } catch (error) {
    console.error('Error parsing character card:', error);
    throw new Error('Invalid character card format');
  }
}

export function validateCharacterCard(card) {
  if (!card.name || card.name.trim() === '') {
    return { valid: false, error: 'Character name is required' };
  }
  return { valid: true };
}

export function getCharacterFromLocalStorage() {
  if (typeof window === 'undefined') return null;
  
  const stored = localStorage.getItem('currentCharacter');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export function saveCharacterToLocalStorage(character) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('currentCharacter', JSON.stringify(character));
}

export function getAllCharactersFromLocalStorage() {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem('characters');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [];
}

export function saveAllCharactersToLocalStorage(characters) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('characters', JSON.stringify(characters));
}
