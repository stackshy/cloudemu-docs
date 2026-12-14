'use client';

import { Fragment, type ReactNode } from 'react';
import { useDocsSearch } from 'fumadocs-core/search/client';
import {
  SearchDialog,
  SearchDialogOverlay,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogClose,
  SearchDialogList,
  SearchDialogListItem,
  SearchDialogFooter,
  type SearchItemType,
} from 'fumadocs-ui/components/dialog/search';
import type { SharedProps } from 'fumadocs-ui/contexts/search';
import { FileText, Hash } from 'lucide-react';

/** How many heading/text matches to show under each page. */
const MATCHES_PER_PAGE = 3;
/** How many pages to show in total. */
const MAX_PAGES = 8;

/**
 * Keep results scannable: every page row, followed by at most a few of its
 * heading/text matches. The raw index returns every matching paragraph, which
 * buries the second page under a wall of text.
 */
function compact(items: SearchItemType[]): SearchItemType[] {
  const out: SearchItemType[] = [];
  let pages = 0;
  let underPage = 0;
  let pageOpen = false;

  for (const item of items) {
    if (item.type === 'page') {
      if (pages >= MAX_PAGES) break;
      pages++;
      underPage = 0;
      pageOpen = true;
      out.push(item);
      continue;
    }

    if (item.type === 'action' || !pageOpen) {
      out.push(item);
      continue;
    }

    if (underPage < MATCHES_PER_PAGE) {
      underPage++;
      out.push(item);
    }
  }

  return out;
}

/**
 * Turns an index snippet (Markdown with <mark> around matches) into plain
 * text, keeping only the match highlight. Code chips, bold, links and heading
 * marks are flattened so a row reads as one clean line.
 */
function snippet(content: ReactNode): ReactNode {
  if (typeof content !== 'string') return content;

  const plain = content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]*)\*\*/g, '$1')
    .replace(/(^|\s)[*_]([^*_]+)[*_]/g, '$1$2')
    .replace(/^#+\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();

  return plain.split(/(<mark>[\s\S]*?<\/mark>)/g).map((part, i) =>
    part.startsWith('<mark>') ? (
      <mark key={i} className="u-search-mark">
        {part.slice(6, -7)}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function ResultItem({ item, onClick }: { item: SearchItemType; onClick: () => void }) {
  if (item.type === 'action') {
    return <SearchDialogListItem item={item} onClick={onClick} />;
  }

  if (item.type === 'page') {
    return (
      <SearchDialogListItem item={item} onClick={onClick} className="u-search-page">
        <FileText aria-hidden className="mt-0.5 size-4 shrink-0 text-fd-muted-foreground" />
        <span className="min-w-0">
          {item.breadcrumbs && item.breadcrumbs.length > 0 && (
            <span className="u-search-crumbs">
              {item.breadcrumbs.map((crumb, i) => (
                <Fragment key={i}>
                  {i > 0 && <span aria-hidden> / </span>}
                  {crumb}
                </Fragment>
              ))}
            </span>
          )}
          <span className="block truncate font-medium text-fd-foreground">
            {snippet(item.content)}
          </span>
        </span>
      </SearchDialogListItem>
    );
  }

  return (
    <SearchDialogListItem item={item} onClick={onClick} className="u-search-sub">
      {item.type === 'heading' ? (
        <Hash aria-hidden className="mt-0.5 size-3.5 shrink-0 text-fd-muted-foreground" />
      ) : (
        <span aria-hidden className="size-3.5 shrink-0" />
      )}
      <span
        className={`min-w-0 ${
          item.type === 'heading'
            ? 'truncate font-medium text-fd-foreground'
            : 'line-clamp-2 text-fd-muted-foreground'
        }`}
      >
        {snippet(item.content)}
      </span>
    </SearchDialogListItem>
  );
}

export default function CustomSearchDialog(props: SharedProps) {
  // Static export: download the prebuilt index from /api/search and run the
  // search engine in the browser. (`type: 'fetch'` expects a live query server,
  // which a static export doesn't have — so it returned no results.)
  const { search, setSearch, query } = useDocsSearch({
    type: 'static',
    from: '/api/search',
  });

  const items =
    query.data === 'empty'
      ? null
      : query.data && query.data.length > 0
        ? compact(query.data)
        : null;

  return (
    <SearchDialog
      search={search}
      onSearchChange={setSearch}
      isLoading={query.isLoading}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList
          items={items}
          Item={ResultItem}
          Empty={() =>
            search.length > 0 ? (
              <div className="py-12 text-center text-sm text-fd-muted-foreground">
                No results found for &quot;{search}&quot;
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-fd-muted-foreground">
                Type to search documentation...
              </div>
            )
          }
        />
      </SearchDialogContent>
      <SearchDialogFooter />
    </SearchDialog>
  );
}
