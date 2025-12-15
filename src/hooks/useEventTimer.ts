// src/hooks/useEventTimer.ts
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

export const useEventTimer = () => {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isEventLive, setIsEventLive] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      const { data, error } = await supabase
        .from('santa_app_config')
        .select('event_start_time, is_event_over')
        .single();

      const config = data;

      if (error) {
        console.error("Error fetching event config:", error);
        return;
      }
      
      if (config?.event_start_time && !config.is_event_over) {
        setIsEventLive(true);
        const startTime = new Date(config.event_start_time).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        setTimeLeft(Math.max(0, 3600 - elapsed)); // 60 min = 3600 sec
      } else {
        setIsEventLive(false);
      }
    };

    fetchConfig();
    const interval = setInterval(fetchConfig, 1000);
    return () => clearInterval(interval);
  }, []);

  return { timeLeft, isEventLive };
};