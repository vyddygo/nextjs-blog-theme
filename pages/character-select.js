import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import SEO from '../components/SEO';
import { parseCharacterCard, saveCharacterToLocalStorage, saveAllCharactersToLocalStorage, getAllCharactersFromLocalStorage } from '../utils/character-utils';

export default function CharacterSelect() {
  const [characters, setCharacters] = useState([]);
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const stored = getAllCharactersFromLocalStorage();
    setCharacters(stored);
  }, []);

  const handleFileImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImporting(true);
    setError('');

    try {
      if (file.name.endsWith('.json')) {
        const text = await file.text();
        const parsed = parseCharacterCard(file.name, text);
        
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target.result;
          parsed.avatarData = base64;
          
          const updatedCharacters = [...characters, parsed];
          setCharacters(updatedCharacters);
          saveAllCharactersToLocalStorage(updatedCharacters);
          setSelectedCharacter(parsed);
        };
        
        if (parsed.avatar) {
          reader.readAsDataURL(file);
        } else {
          const updatedCharacters = [...characters, parsed];
          setCharacters(updatedCharacters);
          saveAllCharactersToLocalStorage(updatedCharacters);
          setSelectedCharacter(parsed);
        }
      } else if (file.name.endsWith('.png')) {
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        
        const textDecoder = new TextDecoder('utf-8');
        const text = textDecoder.decode(uint8Array);
        
        const match = text.match(/\{[^]*"name"[^]*\}/);
        if (match) {
          const parsed = parseCharacterCard(file.name, match[0]);
          
          const reader = new FileReader();
          reader.onload = (event) => {
            parsed.avatarData = event.target.result;
            
            const updatedCharacters = [...characters, parsed];
            setCharacters(updatedCharacters);
            saveAllCharactersToLocalStorage(updatedCharacters);
            setSelectedCharacter(parsed);
          };
          reader.readAsDataURL(file);
        } else {
          throw new Error('No character data found in PNG');
        }
      } else {
        throw new Error('Unsupported file format. Please use .json or .png files.');
      }
    } catch (err) {
      setError(err.message || 'Failed to import character');
    } finally {
      setImporting(false);
    }
  };

  const handleSelectCharacter = (character) => {
    saveCharacterToLocalStorage(character);
    router.push('/chat');
  };

  const handleDeleteCharacter = (index) => {
    const updated = characters.filter((_, i) => i !== index);
    setCharacters(updated);
    saveAllCharactersToLocalStorage(updated);
    if (selectedCharacter === characters[index]) {
      setSelectedCharacter(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <SEO title="Character Select" description="Import and select AI characters" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4">Character Select</h1>
          <p className="text-blue-200 text-lg">Import character cards from SillyTavern or Chub.ai</p>
        </div>

        <div className="max-w-4xl mx-auto mb-8">
          <label className="block">
            <div className="backdrop-blur-lg bg-white/10 p-8 rounded-2xl border-2 border-dashed border-white/30 hover:border-white/50 transition cursor-pointer text-center">
              <div className="text-6xl mb-4">📁</div>
              <p className="text-white text-xl mb-2">
                {importing ? 'Importing...' : 'Click to import character card'}
              </p>
              <p className="text-blue-200 text-sm">Supports .json and .png formats</p>
              <input
                type="file"
                accept=".json,.png"
                onChange={handleFileImport}
                className="hidden"
                disabled={importing}
              />
            </div>
          </label>
          {error && (
            <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200">
              {error}
            </div>
          )}
        </div>

        {selectedCharacter && (
          <div className="max-w-4xl mx-auto mb-8 backdrop-blur-lg bg-gradient-to-r from-purple-500/20 to-blue-500/20 p-6 rounded-2xl border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {selectedCharacter.avatarData && (
                  <img 
                    src={selectedCharacter.avatarData} 
                    alt={selectedCharacter.name}
                    className="w-20 h-20 rounded-full object-cover border-2 border-white/30"
                  />
                )}
                <div>
                  <h3 className="text-2xl font-bold text-white">{selectedCharacter.name}</h3>
                  <p className="text-blue-200">{selectedCharacter.description?.substring(0, 100)}...</p>
                </div>
              </div>
              <button
                onClick={() => handleSelectCharacter(selectedCharacter)}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition shadow-lg"
              >
                Start Chat
              </button>
            </div>
          </div>
        )}

        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-6">Your Characters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {characters.map((char, index) => (
              <div
                key={index}
                className="backdrop-blur-lg bg-white/10 p-6 rounded-2xl border border-white/20 hover:border-white/40 transition cursor-pointer group"
                onClick={() => setSelectedCharacter(char)}
              >
                <div className="flex flex-col items-center text-center space-y-4">
                  {char.avatarData ? (
                    <img 
                      src={char.avatarData} 
                      alt={char.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-white/30 group-hover:border-white/50 transition"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-5xl border-4 border-white/30">
                      👤
                    </div>
                  )}
                  <div className="flex-1 w-full">
                    <h3 className="text-xl font-bold text-white mb-2">{char.name}</h3>
                    <p className="text-sm text-blue-200 line-clamp-3">{char.description}</p>
                    {char.gallery && char.gallery.length > 0 && (
                      <p className="text-xs text-purple-300 mt-2">
                        📸 {char.gallery.length} images
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2 w-full">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectCharacter(char);
                      }}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                    >
                      Chat
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCharacter(index);
                      }}
                      className="px-4 py-2 bg-red-600/80 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {characters.length === 0 && (
            <div className="text-center py-16 backdrop-blur-lg bg-white/5 rounded-2xl border border-white/10">
              <div className="text-6xl mb-4">🎭</div>
              <p className="text-white text-xl mb-2">No characters yet</p>
              <p className="text-blue-200">Import a character card to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
