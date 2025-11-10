import { useState } from 'react';

export default function CharacterPreview({ character, onUpdate, onAvatarChange }) {
  const [editingAvatar, setEditingAvatar] = useState(false);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const avatarData = event.target.result;
      if (onAvatarChange) {
        onAvatarChange(avatarData);
      }
      if (onUpdate) {
        onUpdate({ ...character, avatarData });
      }
      setEditingAvatar(false);
    };
    reader.readAsDataURL(file);
  };

  const parseMessageExamples = (mesExample) => {
    if (!mesExample) return [];
    
    const lines = mesExample.split('\n').filter(line => line.trim());
    const examples = [];
    
    for (const line of lines) {
      if (line.includes('{{char}}:') || line.includes(`${character.name}:`)) {
        const content = line.replace(/{{char}}:|.*?:/g, '').trim();
        examples.push({ role: 'character', content });
      } else if (line.includes('{{user}}:') || line.includes('You:')) {
        const content = line.replace(/{{user}}:|You:/g, '').trim();
        examples.push({ role: 'user', content });
      }
    }
    
    return examples;
  };

  const messageExamples = parseMessageExamples(character.mes_example);
  const alternateGreetings = character.alternate_greetings || [];

  return (
    <div className="space-y-6">
      <div className="backdrop-blur-lg bg-gradient-to-br from-purple-500/10 to-blue-500/10 p-8 rounded-2xl border border-white/20">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative group">
              {character.avatarData ? (
                <img
                  src={character.avatarData}
                  alt={character.name}
                  className="w-48 h-48 rounded-2xl object-cover border-4 border-white/30 shadow-xl"
                />
              ) : (
                <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-7xl border-4 border-white/30 shadow-xl">
                  👤
                </div>
              )}
              <button
                onClick={() => setEditingAvatar(!editingAvatar)}
                className="absolute bottom-2 right-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition opacity-0 group-hover:opacity-100"
              >
                📷
              </button>
            </div>
            
            {editingAvatar && (
              <label className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition cursor-pointer">
                Upload Avatar
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-4xl font-bold text-white mb-2">{character.name}</h2>
              {character.creator && (
                <p className="text-blue-300 text-sm">Created by {character.creator}</p>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Description</h3>
              <p className="text-blue-100 text-sm leading-relaxed">
                {character.description || 'No description available'}
              </p>
            </div>

            {character.personality && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Personality</h3>
                <p className="text-blue-100 text-sm leading-relaxed">{character.personality}</p>
              </div>
            )}

            {character.scenario && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Scenario</h3>
                <p className="text-blue-100 text-sm leading-relaxed">{character.scenario}</p>
              </div>
            )}

            {character.tags && character.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {character.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-600/30 border border-purple-400/30 text-purple-200 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {character.first_mes && (
        <div className="backdrop-blur-lg bg-white/10 p-6 rounded-xl border border-white/20">
          <h3 className="text-xl font-bold text-white mb-3">First Message</h3>
          <p className="text-blue-100 leading-relaxed">{character.first_mes}</p>
        </div>
      )}

      {alternateGreetings.length > 0 && (
        <div className="backdrop-blur-lg bg-white/10 p-6 rounded-xl border border-white/20">
          <h3 className="text-xl font-bold text-white mb-3">Alternate Greetings</h3>
          <div className="space-y-3">
            {alternateGreetings.map((greeting, index) => (
              <div key={index} className="p-4 bg-white/5 rounded-lg border border-white/10">
                <p className="text-sm text-purple-300 mb-1">Greeting {index + 1}</p>
                <p className="text-blue-100">{greeting}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {messageExamples.length > 0 && (
        <div className="backdrop-blur-lg bg-white/10 p-6 rounded-xl border border-white/20">
          <h3 className="text-xl font-bold text-white mb-3">Message Examples</h3>
          <div className="space-y-3">
            {messageExamples.map((example, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg ${
                  example.role === 'character'
                    ? 'bg-purple-500/20 border border-purple-400/30'
                    : 'bg-blue-500/20 border border-blue-400/30'
                }`}
              >
                <p className="text-xs font-semibold mb-1 uppercase tracking-wide text-white/70">
                  {example.role === 'character' ? character.name : 'User'}
                </p>
                <p className="text-blue-100">{example.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
