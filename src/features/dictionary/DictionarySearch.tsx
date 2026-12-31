import { Search } from 'lucide-react';

interface DictionarySearchProps {
  query: string;
  setQuery: (q: string) => void;
}

export function DictionarySearch({ query, setQuery }: DictionarySearchProps) {
  return (
    <div className="relative w-full mb-6">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-muted-foreground" />
      </div>
      <input
        type="search"
        aria-label="Search the dictionary"
        className="block w-full pl-11 pr-4 py-3 border border-border rounded-2xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
        placeholder="Search Thai, English or sound"
        value={query}
        onChange={e => {
          setQuery(e.target.value);
        }}
      />
    </div>
  );
}
