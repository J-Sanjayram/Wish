import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import AnimatedBackground from './AnimatedBackground';
import Navigation from './Navigation';
import Footer from './Footer';
import AdsterraSocialBanner from './AdsterraSocialBanner';
import { useToast } from '../context/ToastContext';

const WishForm = lazy(() => import('./WishForm'));
const SuccessCard = lazy(() => import('./SuccessCard'));
const CelebrationScreen = lazy(() => import('./CelebrationScreen'));
const PrivacyPolicy = lazy(() => import('./PrivacyPolicy'));
const TermsOfService = lazy(() => import('./TermsOfService'));
const About = lazy(() => import('./About'));
const Contact = lazy(() => import('./Contact'));
const ImageManager = lazy(() => import('./ImageManager'));
const MarriageInvitationFormNew = lazy(() => import('./MarriageInvitationFormNew'));
const RemoveBackground = lazy(() => import('./RemoveBackground'));
const LandingPage = lazy(() => import('./LandingPage'));

const generateWishId = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export interface Wish {
  id: string;
  from: string;
  to: string;
  message: string;
  imageUrl?: string;
  journeyImages?: string[];
  masterId?: string;
  song?: {
    title: string;
    artist: string;
    previewUrl: string;
    startTime: number;
    duration: number;
  };
  date: string;
  timestamp: number;
}

const cleanupOldWishes = async () => {
  try {
    const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
    const { data: oldWishes } = await supabase
      .from('wishes')
      .select('id, imageUrl, journeyImages')
      .lt('timestamp', twentyFourHoursAgo);

    if (oldWishes && oldWishes.length > 0) {
      for (const wish of oldWishes) {
        const filesToDelete: string[] = [];
        if (wish.imageUrl) {
          const fileName = wish.imageUrl.split('/').pop();
          if (fileName) filesToDelete.push(fileName);
        }
        if (wish.journeyImages) {
          wish.journeyImages.forEach((url: string) => {
            const fileName = url.split('/').pop();
            if (fileName) filesToDelete.push(fileName);
          });
        }
        if (filesToDelete.length > 0) {
          await supabase.storage.from('wishes').remove(filesToDelete);
        }
      }

      await supabase.from('wishes').delete().lt('timestamp', twentyFourHoursAgo);
    }
  } catch (error) {
    console.error('Cleanup failed:', error);
  }
};

const cleanupExpiredInvitations = async () => {
  try {
    const now = new Date().toISOString();
    const { data: expiredInvitations } = await supabase
      .from('marriage_invitations')
      .select('id, images, image_ids')
      .lt('expires_at', now);

    if (expiredInvitations && expiredInvitations.length > 0) {
      for (const invitation of expiredInvitations) {
        if (invitation.image_ids && invitation.image_ids.length > 0) {
          const filesToDelete = invitation.image_ids
            .map((id: string) => {
              const files = invitation.images.filter((url: string) => url.includes(id));
              return files.map((url: string) => url.split('/').pop()).filter(Boolean);
            })
            .flat();

          if (filesToDelete.length > 0) {
            await supabase.storage.from('marriage-invitations').remove(filesToDelete);
          }
        }
      }

      await supabase.from('marriage_invitations').delete().lt('expires_at', now);
    }
  } catch (error) {
    console.error('Marriage invitation cleanup failed:', error);
  }
};

interface MainAppProps {
  defaultPage?: string;
}

const MainApp: React.FC<MainAppProps> = ({ defaultPage }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [currentView, setCurrentView] = useState<'form' | 'success' | 'celebration' | 'loading'>('loading');
  const [currentPage, setCurrentPage] = useState<string>(defaultPage || 'home');
  const [shareUrl, setShareUrl] = useState('');
  const [celebrationWish, setCelebrationWish] = useState<Wish | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentWish, setCurrentWish] = useState<Wish | null>(null);

  useEffect(() => {
    if (defaultPage) {
      setCurrentPage(defaultPage);
    } else {
      setCurrentPage('home');
    }
  }, [defaultPage]);

  useEffect(() => {
    cleanupOldWishes();
    cleanupExpiredInvitations();

    const urlParams = new URLSearchParams(window.location.search);
    const wishId = urlParams.get('wish');

    if (wishId) {
      const fetchWish = async () => {
        try {
          const { data, error } = await supabase.from('wishes').select('*').eq('id', wishId).single();
          if (error || !data) throw error;
          setCelebrationWish(data as Wish);
          setCurrentView('celebration');
        } catch (error) {
          console.error('Error fetching wish:', error);
          setCelebrationWish({
            id: 'default',
            to: 'Friend',
            message: 'Wishing you a wonderful birthday filled with happiness and joy!',
            from: 'Someone Special',
            date: new Date().toLocaleString(),
            timestamp: Date.now(),
            masterId: 'default',
          });
          setCurrentView('celebration');
        }
      };

      fetchWish();
    } else {
      setCurrentView('form');
    }
  }, []);

  const uploadImageToSupabase = async (file: File, fileName: string): Promise<{ url: string; fileId: string }> => {
    const { error } = await supabase.storage.from('wishes').upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw error;

    const {
      data: { publicUrl },
    } = supabase.storage.from('wishes').getPublicUrl(fileName);

    return { url: publicUrl, fileId: fileName.split('.')[0] };
  };

  const handleFormSubmit = async (formData: {
    fromName: string;
    toName: string;
    message: string;
    image: string | null;
    journeyImages: File[];
    song?: {
      title: string;
      artist: string;
      previewUrl: string;
      startTime: number;
      duration: number;
    };
  }) => {
    setIsSubmitting(true);
    const wishId = generateWishId();
    const masterId = generateWishId();
    let imageUrl = '';
    const journeyImageUrls: string[] = [];

    try {
      if (formData.image) {
        const response = await fetch(formData.image);
        const blob = await response.blob();
        const file = new File([blob], 'profile.png', { type: 'image/png' });
        const result = await uploadImageToSupabase(file, `${masterId}-main.webp`);
        imageUrl = result.url;
      }

      if (formData.journeyImages.length > 0) {
        for (let i = 0; i < formData.journeyImages.length; i++) {
          const result = await uploadImageToSupabase(formData.journeyImages[i], `${masterId}-journey-${i}.webp`);
          journeyImageUrls.push(result.url);
        }
      }

      const wish: Wish = {
        id: wishId,
        from: formData.fromName,
        to: formData.toName,
        message: formData.message,
        imageUrl,
        journeyImages: journeyImageUrls,
        masterId,
        song: formData.song,
        date: new Date().toLocaleString(),
        timestamp: Date.now(),
      };

      setCurrentWish(wish);

      const { error } = await supabase.from('wishes').insert([wish]);
      if (error) throw error;

      const url = `${window.location.origin}/?wish=${wishId}`;
      setShareUrl(url);
      setCurrentView('success');
      showToast('Birthday wish created!', { description: 'Your share link is ready to send.' });
    } catch (error) {
      showToast('Could not create wish', { description: 'Please verify your connection and try again.', variant: 'error' });
      console.error('Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      showToast('Link copied to clipboard!', { description: 'Ready to paste anywhere.' });
    });
  };

  const handleShareWhatsApp = () => {
    const text = '🎉 You have a special birthday wish! Click to unfold it: ' + shareUrl;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  };

  const handleCreateAnother = () => {
    setCurrentView('form');
    setShareUrl('');
  };

  const handleNavigate = (page: string) => {
    const routeMap: Record<string, string> = {
      home: '/',
      'birthday-wishes': '/tools/birthday-wishes',
      marriage: '/tools/marriage-invitation',
      'marriage-invitation': '/tools/marriage-invitation',
      'remove-bg': '/tools/remove-background',
      'remove-background': '/tools/remove-background',
      'photo-resizer': '/tools/photo-resizer',
      manage: '/manage',
      about: '/about',
      contact: '/contact',
      privacy: '/privacy',
      terms: '/terms',
    };

    const targetRoute = routeMap[page];
    if (targetRoute) {
      navigate(targetRoute);
    }
    setCurrentPage(page);
    if (page === 'home' || page === 'birthday-wishes') {
      setCurrentView('form');
    }
  };

  if (currentView === 'loading') {
    return (
      <>
        <AnimatedBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <div className="studio-glass px-8 py-7 rounded-3xl text-center text-white">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-white/25 border-t-white mx-auto mb-3" />
            <p className="text-sm font-medium text-white/85">Unfolding birthday wish…</p>
          </div>
        </div>
      </>
    );
  }

  if (currentView === 'celebration' && celebrationWish) {
    return <CelebrationScreen wish={celebrationWish} />;
  }

  if (currentPage === 'home') {
    return (
      <>
        <Navigation onNavigate={handleNavigate} currentPage={currentPage} />
        <LandingPage onNavigate={handleNavigate} />
      </>
    );
  }

  if (currentPage === 'birthday-wishes') {
    return (
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Navigation onNavigate={handleNavigate} currentPage={currentPage} />
        <div className="relative z-10 pt-28 pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Suspense fallback={<div className="text-white/70 text-center py-20">Loading studio…</div>}>
              {currentView === 'form' && <WishForm onSubmit={handleFormSubmit} isSubmitting={isSubmitting} />}
              {currentView === 'success' && currentWish && (
                <SuccessCard
                  shareUrl={shareUrl}
                  masterId={currentWish.masterId}
                  onCopyLink={handleCopyLink}
                  onShareWhatsApp={handleShareWhatsApp}
                  onCreateAnother={handleCreateAnother}
                />
              )}
            </Suspense>
          </div>
          <AdsterraSocialBanner />
          <Footer onNavigate={handleNavigate} />
        </div>
      </div>
    );
  }

  if (currentPage === 'marriage') {
    return (
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Navigation onNavigate={handleNavigate} currentPage="marriage-invitation" />
        <div className="relative z-10">
          <Suspense fallback={<div className="text-white/70 text-center py-24">Loading…</div>}>
            <MarriageInvitationFormNew />
          </Suspense>
          <Footer onNavigate={handleNavigate} />
        </div>
      </div>
    );
  }

  if (currentPage === 'remove-bg') {
    return (
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Navigation onNavigate={handleNavigate} currentPage="remove-background" />
        <div className="relative z-10">
          <Suspense fallback={<div className="text-white/70 text-center py-24">Loading…</div>}>
            <RemoveBackground />
          </Suspense>
          <Footer onNavigate={handleNavigate} />
        </div>
      </div>
    );
  }

  const secondaryContent = () => {
    switch (currentPage) {
      case 'privacy':
        return <PrivacyPolicy />;
      case 'terms':
        return <TermsOfService />;
      case 'about':
        return <About />;
      case 'manage':
        return <ImageManager onNavigate={handleNavigate} />;
      case 'contact':
        return <Contact />;
      default:
        return null;
    }
  };

  const renderedSecondary = secondaryContent();
  if (renderedSecondary) {
    return (
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Navigation onNavigate={handleNavigate} currentPage={currentPage} />
        <div className="relative z-10 pt-28 pb-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <Suspense fallback={<div className="text-white/70 text-center py-20">Loading…</div>}>
              {renderedSecondary}
            </Suspense>
          </div>
          <Footer onNavigate={handleNavigate} />
        </div>
      </div>
    );
  }

  return (
    <>
      <Navigation onNavigate={handleNavigate} currentPage="home" />
      <LandingPage onNavigate={handleNavigate} />
    </>
  );
};

export default MainApp;
