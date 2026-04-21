'use client';

import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/language-context';

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div className="flex gap-2">
      <Button
        onClick={() => setLocale('en')}
        variant={locale === 'en' ? 'default' : 'outline'}
        size="sm"
        className={locale === 'en' ? 'bg-blue-500 hover:bg-blue-600' : ''}
      >
        English
      </Button>
      <Button
        onClick={() => setLocale('zh')}
        variant={locale === 'zh' ? 'default' : 'outline'}
        size="sm"
        className={locale === 'zh' ? 'bg-blue-500 hover:bg-blue-600' : ''}
      >
        中文
      </Button>
    </div>
  );
}
