export interface ProTableQuery {
  pageNum: number;
  pageSize: number;
  keyword?: string;
  status?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProTableItem {
  id: number;
  name: string;
  status: number;
  createdAt: number;
}

const mockData: ProTableItem[] = Array.from({ length: 128 }).map((_, i) => ({
  id: i + 1,
  name: `测试数据 ${i + 1}`,
  status: i % 2,
  createdAt: Date.now() - i * 1000 * 60 * 60
}));

export function queryProTableList(query: ProTableQuery) {
  let list = [...mockData];

  const { pageNum, pageSize, keyword, status, sortField, sortOrder } = query;

  // search
  if (keyword) {
    list = list.filter((item) => item.name.includes(keyword));
  }

  if (status !== undefined) {
    list = list.filter((item) => item.status === status);
  }

  // sort
  if (sortField && sortOrder) {
    list.sort((a: any, b: any) => {
      if (a[sortField] === b[sortField]) return 0;
      return sortOrder === 'asc' ? (a[sortField] > b[sortField] ? 1 : -1) : a[sortField] < b[sortField] ? 1 : -1;
    });
  }

  const total = list.length;

  const start = (pageNum - 1) * pageSize;
  const end = start + pageSize;

  return {
    list: list.slice(start, end),
    total
  };
}
