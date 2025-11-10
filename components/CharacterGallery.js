import { useState } from 'react';

export default function CharacterGallery({ character, onUpdateCharacter }) {
  const [gallery, setGallery] = useState(character.gallery || []);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);

    try {
      const newImages = [];
      for (const file of files) {
        if (gallery.length + newImages.length >= 15) {
          alert('Maximum 15 images per character');
          break;
        }

        const reader = new FileReader();
        const imageData = await new Promise((resolve) => {
          reader.onload = (event) => resolve(event.target.result);
          reader.readAsDataURL(file);
        });

        newImages.push(imageData);
      }

      const updatedGallery = [...gallery, ...newImages];
      setGallery(updatedGallery);

      if (onUpdateCharacter) {
        onUpdateCharacter({ ...character, gallery: updatedGallery });
      }
    } catch (err) {
      console.error('Error uploading images:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = (index) => {
    const updatedGallery = gallery.filter((_, i) => i !== index);
    setGallery(updatedGallery);

    if (onUpdateCharacter) {
      onUpdateCharacter({ ...character, gallery: updatedGallery });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">
          Character Gallery ({gallery.length}/15)
        </h3>
        {gallery.length < 15 && (
          <label className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition cursor-pointer">
            {uploading ? 'Uploading...' : 'Add Images'}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        )}
      </div>

      {gallery.length === 0 ? (
        <div className="text-center py-12 backdrop-blur-lg bg-white/5 rounded-xl border border-white/10">
          <div className="text-5xl mb-3">🖼️</div>
          <p className="text-white text-lg mb-1">No images yet</p>
          <p className="text-blue-200 text-sm">Upload up to 15 images for this character</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {gallery.map((image, index) => (
            <div key={index} className="relative group">
              <img
                src={image}
                alt={`Gallery ${index + 1}`}
                className="w-full h-40 object-cover rounded-lg border-2 border-white/20 group-hover:border-white/40 transition"
              />
              <button
                onClick={() => handleDeleteImage(index)}
                className="absolute top-2 right-2 w-8 h-8 bg-red-600/90 hover:bg-red-700 text-white rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center font-bold"
              >
                ×
              </button>
              <div className="absolute bottom-2 left-2 right-2 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition text-center">
                Image {index + 1}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
