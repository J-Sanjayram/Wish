import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Search, Trash2, ArrowLeft } from 'lucide-react';
import { supabase } from '../supabase';
import { useToast } from '../context/ToastContext';
import { useStudio } from '../context/StudioContext';

interface ImageManagerProps {
  onNavigate: (page: string) => void;
}

const ImageManager: React.FC<ImageManagerProps> = ({ onNavigate }) => {
  const { showToast } = useToast();
  const { vibe } = useStudio();
  const [fileId, setFileId] = useState('');
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const searchImages = async () => {
    if (!fileId.trim()) return;

    setLoading(true);
    try {
      let wishId = fileId.trim();
      if (wishId.includes('?wish=')) {
        wishId = wishId.split('?wish=')[1].split('&')[0];
      }

      const { data: wish, error: wishError } = await supabase
        .from('wishes')
        .select('id, imageUrl, journeyImages')
        .eq('id', wishId)
        .single();

      if (wishError || !wish) {
        setImages([]);
        showToast('No wish found with that ID', { variant: 'error' });
        return;
      }

      if (!wish.imageUrl && (!wish.journeyImages || wish.journeyImages.length === 0)) {
        setImages([]);
        showToast('No images attached to this wish', { variant: 'info' });
        return;
      }

      const imageUrls: string[] = [];
      if (wish.imageUrl) imageUrls.push(wish.imageUrl);
      if (wish.journeyImages) imageUrls.push(...wish.journeyImages);

      const imageList = imageUrls.map(url => ({
        name: url.split('/').pop() || '',
        id: wishId,
        url,
        wishId: wish.id,
      }));

      setImages(imageList);
    } catch (error) {
      console.error('Search failed:', error);
      showToast('Failed to search images', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const deleteAllImages = async () => {
    if (images.length === 0) return;

    setDeleting('all');
    try {
      const fileNames = images.map(img => img.name);
      const { error: storageError } = await supabase.storage.from('wishes').remove(fileNames);
      if (storageError) throw storageError;

      await supabase.from('wishes').update({ imageUrl: null, journeyImages: [] }).eq('id', images[0]?.wishId);

      setImages([]);
      showToast('All images permanently deleted');
    } catch (error) {
      console.error('Delete failed:', error);
      showToast('Failed to delete images', { variant: 'error' });
    } finally {
      setDeleting(null);
    }
  };

  return (
    <motion.div
      className="studio-glass rounded-3xl p-6 sm:p-10 border border-white/15 space-y-6"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="text-center space-y-2">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${vibe.badgeClass}`}>
          <FolderOpen className="w-3.5 h-3.5" /> Ephemeral Vault
        </div>
        <h2 className="font-display text-3xl font-bold text-white">Manage Wish Images</h2>
        <p className="text-sm text-white/60">Paste your sharing URL or Wish ID to inspect or remove uploaded media.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={fileId}
          onChange={e => setFileId(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && searchImages()}
          placeholder="Paste wish URL or ID (e.g. https://unfoldly.netlify.app/?wish=abc123)"
          className="flex-1 px-4 py-3 text-sm rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder-white/40 focus:border-violet-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={searchImages}
          disabled={loading}
          className={`px-6 py-3 rounded-xl bg-gradient-to-r ${vibe.accentGradient} text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50`}
        >
          <Search className="w-4 h-4" />
          {loading ? 'Searching…' : 'Lookup'}
        </button>
      </div>

      {images.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-white/10">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h3 className="text-base font-semibold text-white">Found {images.length} Image(s)</h3>
            <button
              type="button"
              onClick={deleteAllImages}
              disabled={deleting === 'all'}
              className="px-4 py-2 rounded-xl bg-rose-500/85 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleting === 'all' ? 'Deleting…' : 'Delete All Images'}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {images.map((image, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.05] border border-white/10">
                <img src={image.url} alt="Uploaded" className="w-14 h-14 object-cover rounded-xl flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white text-sm truncate">{image.name}</p>
                  <p className="text-xs font-mono text-white/50 truncate">ID: {image.id}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/80 hover:text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Studio Home
        </button>
      </div>
    </motion.div>
  );
};

export default ImageManager;
