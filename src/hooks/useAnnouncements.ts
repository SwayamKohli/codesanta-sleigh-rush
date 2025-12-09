// src/hooks/useAnnouncements.ts
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export const useAnnouncements = () => {
  const [latestAnnouncement, setLatestAnnouncement] = useState<{ id: string; message: string; priority: string } | null>(null);
  const [lastSeenId, setLastSeenId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('santa_last_announcement');
    if (stored) {
      setLastSeenId(stored);
    }

    const poll = async () => {
      const { data, error } = await supabase
        .from('santa_announcements')
        .select('id, message, priority')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error || !data || data.length === 0) return;

      const latest = data[0];
      if (latest.id !== lastSeenId) {
        setLatestAnnouncement(latest);
        setLastSeenId(latest.id);
        localStorage.setItem('santa_last_announcement', latest.id);
      }
    };

    poll();
    const interval = setInterval(poll, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, [lastSeenId]);

  const dismiss = () => {
    setLatestAnnouncement(null);
  };

  return { latestAnnouncement, dismiss };
};