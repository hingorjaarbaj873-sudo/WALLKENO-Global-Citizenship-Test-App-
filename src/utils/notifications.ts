export type PermissionStatus = NotificationPermission | 'unsupported';

export function getNotificationPermission(): PermissionStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<PermissionStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export async function sendBrowserNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'wallkeno-study-reminder',
          data: { url: '/' },
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
    });
    return true;
  } catch {
    try {
      new Notification(title, { body, icon: '/pwa-192x192.png' });
      return true;
    } catch {
      return false;
    }
  }
}

export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration optional in restricted iframe previews
    });
  });
}

export function getCountrySpeechLocale(
  country: 'USA' | 'UK' | 'Canada'
): 'en-US' | 'en-GB' | 'en-CA' {
  if (country === 'UK') return 'en-GB';
  if (country === 'Canada') return 'en-CA';
  return 'en-US';
}

export function getExplanationSpeechLocale(
  lang: 'EN' | 'GU' | 'HI' | 'ES' | 'AR',
  country: 'USA' | 'UK' | 'Canada'
): string {
  switch (lang) {
    case 'GU':
      return 'gu-IN';
    case 'HI':
      return 'hi-IN';
    case 'ES':
      return 'es-ES';
    case 'AR':
      return 'ar-SA';
    default:
      return getCountrySpeechLocale(country);
  }
}

function findMatchingVoice(locale: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const lower = locale.toLowerCase();
  const exact = voices.find((v) => v.lang.toLowerCase() === lower);
  if (exact) return exact;
  const prefix = lower.split('-')[0];
  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) || null;
}

export function speakText(
  text: string,
  lang: string = 'en-US',
  rate: number = 0.96
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    const voice = findMatchingVoice(lang);
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function speakTextAsync(
  text: string,
  lang: string,
  rate: number,
  isCancelled: () => boolean
): Promise<boolean> {
  return new Promise((resolve) => {
    if (
      isCancelled() ||
      !text.trim() ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      resolve(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallbackTimer);
      resolve(ok);
    };

    // Safety fallback so sequence never hangs on silent/restricted browsers
    const estimatedMs = Math.max(2500, Math.min(28000, (text.length / Math.max(0.5, rate)) * 105 + 2200));
    const fallbackTimer = window.setTimeout(() => finish(true), estimatedMs);

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = rate;
      const voice = findMatchingVoice(lang);
      if (voice) utter.voice = voice;

      utter.onend = () => finish(!isCancelled());
      utter.onerror = () => finish(false);

      if (isCancelled()) {
        finish(false);
        return;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      finish(false);
    }
  });
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
