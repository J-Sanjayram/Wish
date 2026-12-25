import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteMarriageImage } from '../supabase';
import AnimatedBackground from './AnimatedBackground';
import { useToast } from '../context/ToastContext';

const DeleteMarriageHandler: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const deleteId = window.location.pathname.match(/\/delete-marriage\/(.+)$/)?.[1];
    if (deleteId) {
      const handleDelete = async () => {
        try {
          const success = await deleteMarriageImage(deleteId);
          showToast(success ? 'Invitation media deleted' : 'Media not found or already deleted', {
            variant: success ? 'success' : 'info',
          });
        } catch {
          showToast('Failed to delete media', { variant: 'error' });
        }
        navigate('/', { replace: true });
      };
      handleDelete();
    }
  }, [navigate, showToast]);

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      <AnimatedBackground />
      <div className="relative z-10 studio-glass rounded-3xl px-8 py-7 text-center text-white border border-white/15">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/25 border-t-white mx-auto mb-3" />
        <p className="text-sm font-semibold">Deleting wedding media…</p>
      </div>
    </div>
  );
};

export default DeleteMarriageHandler;
