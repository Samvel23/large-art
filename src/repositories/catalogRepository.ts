import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../lib/db";
import type {
  ICatalogCategory,
  ICatalogItem,
  ICatalogItemQuery,
  ICatalogRepository,
  ICatalogSearchRow,
} from "../types/catalog";

// Category 0 ("temp") holds unsorted items; services (printing etc.) are not sold online.
const TEMP_CATEGORY_ID = 0;
const SERVICE_KIND = "Ծառայություն";

// Stock is the running sum of daily_cases.Q_ty (inputs positive, sales/returns negative).
// The shelf price is the Price of the most recent 'input' row for the item.
const ITEM_FROM = `
  FROM items i
  LEFT JOIN (
    SELECT Item_id, SUM(Q_ty) AS qty FROM daily_cases GROUP BY Item_id
  ) stock ON stock.Item_id = i.Item_id
  LEFT JOIN (
    SELECT dc.Item_id, dc.Price
    FROM daily_cases dc
    JOIN (
      SELECT Item_id, MAX(id) AS last_id
      FROM daily_cases
      WHERE Status = 'input'
      GROUP BY Item_id
    ) last_input ON last_input.last_id = dc.id
  ) price ON price.Item_id = i.Item_id
`;

const ITEM_COLUMNS = `
  i.Item_id, i.Bar_code, i.Item_name, i.Dasaran, i.Explanation, i.Tarberak,
  i.Autor, i.Produced_by, i.Produced_year, i.Item_image, i.Category_id,
  i.Discount_percent, i.Is_promo,
  COALESCE(stock.qty, 0) AS stock_qty,
  price.Price AS price
`;

const STORE_WHERE = "i.Category_id <> ? AND (i.Prod_serv IS NULL OR i.Prod_serv <> ?)";

interface IItemRow extends RowDataPacket {
  Item_id: number;
  Bar_code: string;
  Item_name: string;
  Dasaran: string | null;
  Explanation: string | null;
  Tarberak: string | null;
  Autor: string | null;
  Produced_by: string | null;
  Produced_year: string | null;
  Item_image: string | null;
  Category_id: number;
  Discount_percent: number;
  Is_promo: number;
  stock_qty: number;
  price: number | null;
}

interface ISearchRow extends RowDataPacket {
  Item_id: number;
  Category_id: number;
  Bar_code: string;
  Item_name: string;
  Autor: string | null;
  Produced_by: string | null;
  Explanation: string | null;
  Tarberak: string | null;
  stock_qty: number;
}

interface ICategoryRow extends RowDataPacket {
  Category_id: number;
  Category_name: string;
  Category_rank: number;
  item_count: number;
}

const emptyToNull = (value: string | null): string | null =>
  value && value.trim() ? value.trim() : null;

// Dasaran holds school grades 1-12 mixed with internal codes (0, 25, 99) and stray commas.
const toGrade = (value: string | null): string | null => {
  const grade = Number(value?.replace(/[^\d]/g, ""));
  return Number.isInteger(grade) && grade >= 1 && grade <= 12 ? String(grade) : null;
};

const toImageUrl = (fileName: string | null): string | null => {
  const file = emptyToNull(fileName);
  const baseUrl = process.env.ITEM_IMAGE_BASE_URL;
  return file && baseUrl ? `${baseUrl.replace(/\/$/, "")}/${encodeURIComponent(file)}` : null;
};

const toItem = (row: IItemRow): ICatalogItem => {
  const discountPercent = Number(row.Discount_percent);
  const price = row.price === null ? null : Number(row.price);

  return {
    id: row.Item_id,
    barcode: row.Bar_code,
    name: row.Item_name,
    grade: toGrade(row.Dasaran),
    description: emptyToNull(row.Explanation),
    variant: emptyToNull(row.Tarberak),
    author: emptyToNull(row.Autor),
    publisher: emptyToNull(row.Produced_by),
    year: emptyToNull(row.Produced_year),
    categoryId: row.Category_id,
    imageUrl: toImageUrl(row.Item_image),
    price,
    discountPercent,
    finalPrice:
      price === null ? null : Math.round(price * (100 - discountPercent)) / 100,
    isPromo: row.Is_promo === 1,
    inStock: Number(row.stock_qty) > 0,
  };
};

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, "\\$&");

export const catalogRepository: ICatalogRepository = {
  getCategories: async () => {
    const [rows] = await getDb().query<ICategoryRow[]>(
      `SELECT c.Category_id, c.Category_name, c.Category_rank, COUNT(i.Item_id) AS item_count
       FROM categories c
       LEFT JOIN items i
         ON i.Category_id = c.Category_id
         AND (i.Prod_serv IS NULL OR i.Prod_serv <> ?)
       WHERE c.Category_id <> ?
       GROUP BY c.Category_id, c.Category_name, c.Category_rank
       ORDER BY c.Category_rank`,
      [SERVICE_KIND, TEMP_CATEGORY_ID],
    );

    return rows.map(
      (row): ICatalogCategory => ({
        id: row.Category_id,
        name: row.Category_name,
        rank: row.Category_rank,
        itemCount: Number(row.item_count),
      }),
    );
  },

  getItems: async (query: ICatalogItemQuery) => {
    const conditions = [STORE_WHERE];
    const params: (string | number)[] = [TEMP_CATEGORY_ID, SERVICE_KIND];

    if (query.categoryId !== undefined) {
      conditions.push("i.Category_id = ?");
      params.push(query.categoryId);
    }

    if (query.search) {
      const like = `%${escapeLike(query.search)}%`;
      conditions.push("(i.Item_name LIKE ? OR i.Autor LIKE ? OR i.Bar_code = ?)");
      params.push(like, like, query.search);
    }

    if (query.inStockOnly) {
      conditions.push("COALESCE(stock.qty, 0) > 0");
    }

    const where = `WHERE ${conditions.join(" AND ")}`;
    const db = getDb();

    const [[countRows], [rows]] = await Promise.all([
      db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total ${ITEM_FROM} ${where}`, params),
      db.query<IItemRow[]>(
        `SELECT ${ITEM_COLUMNS} ${ITEM_FROM} ${where}
         ORDER BY (COALESCE(stock.qty, 0) > 0) DESC, i.Is_promo DESC, i.Item_name, i.Item_id
         LIMIT ? OFFSET ?`,
        [...params, query.pageSize, (query.page - 1) * query.pageSize],
      ),
    ]);

    return {
      items: rows.map(toItem),
      total: Number(countRows[0]?.total ?? 0),
      page: query.page,
      pageSize: query.pageSize,
    };
  },

  getItemById: async (id: number) => {
    const [rows] = await getDb().query<IItemRow[]>(
      `SELECT ${ITEM_COLUMNS} ${ITEM_FROM} WHERE ${STORE_WHERE} AND i.Item_id = ?`,
      [TEMP_CATEGORY_ID, SERVICE_KIND, id],
    );

    return rows[0] ? toItem(rows[0]) : null;
  },

  getItemsByIds: async (ids: number[]) => {
    if (ids.length === 0) {
      return [];
    }
    const [rows] = await getDb().query<IItemRow[]>(
      `SELECT ${ITEM_COLUMNS} ${ITEM_FROM} WHERE ${STORE_WHERE} AND i.Item_id IN (?)`,
      [TEMP_CATEGORY_ID, SERVICE_KIND, ids],
    );
    const byId = new Map(rows.map((row) => [row.Item_id, toItem(row)]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  },

  getSearchRows: async () => {
    const [rows] = await getDb().query<ISearchRow[]>(
      `SELECT i.Item_id, i.Category_id, i.Bar_code, i.Item_name, i.Autor, i.Produced_by,
              i.Explanation, i.Tarberak, COALESCE(stock.qty, 0) AS stock_qty
       FROM items i
       LEFT JOIN (
         SELECT Item_id, SUM(Q_ty) AS qty FROM daily_cases GROUP BY Item_id
       ) stock ON stock.Item_id = i.Item_id
       WHERE ${STORE_WHERE}`,
      [TEMP_CATEGORY_ID, SERVICE_KIND],
    );

    return rows.map(
      (row): ICatalogSearchRow => ({
        id: row.Item_id,
        categoryId: row.Category_id,
        inStock: Number(row.stock_qty) > 0,
        barcode: row.Bar_code,
        name: row.Item_name,
        details: [row.Autor, row.Produced_by, row.Explanation, row.Tarberak]
          .filter(Boolean)
          .join(" "),
      }),
    );
  },
};
