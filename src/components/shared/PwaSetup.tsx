'use client';

import { useEffect } from 'react';

interface PeriodicSyncManager {
  register(tag: string, options?: { minInterval?: number }): Promise<void>;
}

interface ServiceWorkerRegistrationWithSync extends ServiceWorkerRegistration {
  periodicSync?: PeriodicSyncManager;
}

const setupPeriodicSync = async (registration: ServiceWorkerRegistration) => {
  const reg = registration as ServiceWorkerRegistrationWithSync;
  if (reg.periodicSync) {
    try {
      const status = await navigator.permissions.query({
        name: 'periodic-background-sync' as PermissionName,
      });

      if (status.state === 'granted') {
        await reg.periodicSync.register('check-reminder', {
          minInterval: 30 * 24 * 60 * 60 * 1000,
        });
        console.log('Periodic sync registered!');
      }
    } catch (error) {
      console.error('Periodic sync could not be registered:', error);
    }
  }
};

const checkLocalReminder = () => {
  try {
    const lastVisit = localStorage.getItem('followins_last_visit');
    const now = Date.now();

    if (lastVisit) {
      const daysPassed = (now - parseInt(lastVisit, 10)) / (1000 * 60 * 60 * 24);
      if (daysPassed > 30 && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('Waktunya Cek Instagram Kamu!', {
          body: 'Sudah lebih dari 1 bulan sejak terakhir kali kamu mengecek siapa yang unfollow. Yuk periksa sekarang!',
          icon: '/icon.png',
        });
        localStorage.setItem('followins_last_visit', now.toString());
      }
    } else {
      localStorage.setItem('followins_last_visit', now.toString());
    }
  } catch (e) {
    console.error('Failed to check local reminder', e);
  }
};

export default function PwaSetup() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(async (registration) => {
        console.log('Service Worker registered with scope:', registration.scope);

        if ('Notification' in window && Notification.permission === 'default') {
          setTimeout(() => {
            Notification.requestPermission().then(permission => {
              if (permission === 'granted') {
                console.log('Notification permission granted.');
                setupPeriodicSync(registration);
              }
            });
          }, 5000);
        } else if ('Notification' in window && Notification.permission === 'granted') {
          setupPeriodicSync(registration);
        }
      }).catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
    }

    checkLocalReminder();
  }, []);

  return null;
}
