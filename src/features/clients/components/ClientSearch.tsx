import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { useI18n } from '@/i18n';
import '../i18n';

interface ClientSearchProps {
  onSearch: (term: string) => void;
}

/**
 * Debounced search input. The backend has no search endpoint, so the
 * parent combines this term with a client-side filter.
 */
export function ClientSearch({ onSearch }: ClientSearchProps) {
  const { t } = useI18n();
  const [term, setTerm] = useState('');
  const debouncedTerm = useDebounce(term);

  useEffect(() => {
    onSearch(debouncedTerm);
  }, [debouncedTerm, onSearch]);

  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder={t('clients.search.placeholder')}
        className="pl-9"
        aria-label={t('clients.search.aria')}
      />
    </div>
  );
}