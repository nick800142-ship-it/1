// Supabase/PostgREST silently caps a single response at 1000 rows. Any
// dashboard that sums a whole table must page through it, otherwise older rows
// are dropped without an error and the totals come out wrong.
export const SUPABASE_PAGE_SIZE = 1000;
const MAX_PAGES = 200;
// Pages after the first are requested in parallel batches; a 13-page table
// takes ~4 round trips instead of 13 sequential ones.
const PARALLEL_PAGES = 4;

type PageResult<T> = PromiseLike<{
  data: T[] | null;
  error: { message: string } | null;
}>;

export async function fetchAllRows<T>(
  buildPage: (from: number, to: number) => PageResult<T>,
  pageSize = SUPABASE_PAGE_SIZE,
): Promise<{ data: T[] | null; error: { message: string } | null }> {
  const rows: T[] = [];
  const fetchPage = (page: number) => buildPage(page * pageSize, page * pageSize + pageSize - 1);

  const first = await fetchPage(0);
  if (first.error) return { data: null, error: first.error };
  const firstBatch = first.data ?? [];
  rows.push(...firstBatch);
  if (firstBatch.length < pageSize) return { data: rows, error: null };

  for (let start = 1; start < MAX_PAGES; start += PARALLEL_PAGES) {
    const pages = Array.from(
      { length: Math.min(PARALLEL_PAGES, MAX_PAGES - start) },
      (_, index) => start + index,
    );
    const results = await Promise.all(pages.map(fetchPage));
    for (const result of results) {
      if (result.error) return { data: null, error: result.error };
      const batch = result.data ?? [];
      rows.push(...batch);
      if (batch.length < pageSize) return { data: rows, error: null };
    }
  }
  return {
    data: null,
    error: { message: "資料筆數超過讀取上限，無法完整載入" },
  };
}
