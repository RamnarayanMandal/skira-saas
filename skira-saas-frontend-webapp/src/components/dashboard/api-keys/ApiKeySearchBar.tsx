import { Search, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ApiKeySearchBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateClick: () => void;
}

export function ApiKeySearchBar({
  searchQuery,
  onSearchChange,
  onCreateClick,
}: ApiKeySearchBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search API keys by name, prefix, environment, or status..."
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className="pl-10 h-12 text-base border-2 border-border dark:border-border focus:border-emerald-500 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800 transition-all duration-200 bg-background dark:bg-card text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400"
        />
      </div>
      <Button
        onClick={onCreateClick}
        className="h-12 px-6 text-base font-medium bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 dark:from-purple-500 dark:to-indigo-500 dark:hover:from-purple-600 dark:hover:to-indigo-600 shadow-lg hover:shadow-xl transition-all duration-200"
      >
        <PlusCircle className="mr-2 h-5 w-5" />
        Create API Key
      </Button>
    </div>
  );
}
