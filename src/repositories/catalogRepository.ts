import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../lib/db";
import type {
  ICatalogCategory,
  ICatalogFacets,
  ICatalogItem,
  ICatalogItemQuery,
  ICatalogRepository,
  ICatalogSearchRow,
  TCatalogSort,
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

// Only priced items are offered: Trade and Services law Art. 9.7 requires a price on every item
// shown for sale. Needs ITEM_FROM (the price join) in every query that uses it.
const STORE_WHERE =
  "i.Category_id <> ? AND (i.Prod_serv IS NULL OR i.Prod_serv <> ?) AND price.Price > 0";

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
  Dasaran: string | null;
  Discount_percent: number;
  price: number | null;
  Bar_code: string;
  Item_name: string;
  Autor: string | null;
  Produced_by: string | null;
  Explanation: string | null;
  Tarberak: string | null;
  stock_qty: number;
}

interface IFacetRow extends RowDataPacket {
  Dasaran: string | null;
  Produced_by: string | null;
  item_count: number;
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

const toGradeNumber = (value: string | null): number | null => Number(toGrade(value)) || null;

const toFinalPrice = (price: number | null, discountPercent: number): number | null =>
  price === null ? null : Math.round(price * (100 - discountPercent)) / 100;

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
    finalPrice: toFinalPrice(price, discountPercent),
    isPromo: row.Is_promo === 1,
    inStock: Number(row.stock_qty) > 0,
  };
};

// Same digits-only rule as toGrade, applied in SQL so "5," and "5" filter together.
const GRADE_SQL = "CAST(REGEXP_REPLACE(COALESCE(i.Dasaran, ''), '[^0-9]', '') AS UNSIGNED)";

// Stock first, then the chosen price order (every store item has a price, see STORE_WHERE).
const ORDER_BY: Record<TCatalogSort, string> = {
  default: "(COALESCE(stock.qty, 0) > 0) DESC, i.Is_promo DESC, i.Item_name, i.Item_id",
  price_asc: `(COALESCE(stock.qty, 0) > 0) DESC,
    price.Price * (100 - i.Discount_percent) ASC, i.Item_name, i.Item_id`,
  price_desc: `(COALESCE(stock.qty, 0) > 0) DESC,
    price.Price * (100 - i.Discount_percent) DESC, i.Item_name, i.Item_id`,
};

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, "\\$&");

export const catalogRepository: ICatalogRepository = {
  getCategories: async () => {
    const [rows] = await getDb().query<ICategoryRow[]>(
      `SELECT c.Category_id, c.Category_name, c.Category_rank, COALESCE(counts.item_count, 0) AS item_count
       FROM categories c
       LEFT JOIN (
         SELECT i.Category_id, COUNT(*) AS item_count
         ${ITEM_FROM}
         WHERE ${STORE_WHERE}
         GROUP BY i.Category_id
       ) counts ON counts.Category_id = c.Category_id
       WHERE c.Category_id <> ?
       ORDER BY c.Category_rank`,
      [TEMP_CATEGORY_ID, SERVICE_KIND, TEMP_CATEGORY_ID],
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

    if (query.grade !== undefined) {
      conditions.push(`${GRADE_SQL} = ?`);
      params.push(query.grade);
    }

    if (query.publisher) {
      conditions.push("i.Produced_by = ?");
      params.push(query.publisher);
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
         ORDER BY ${ORDER_BY[query.sort]}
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
      `SELECT i.Item_id, i.Category_id, i.Dasaran, i.Bar_code, i.Item_name, i.Autor,
              i.Produced_by, i.Explanation, i.Tarberak, i.Discount_percent,
              COALESCE(stock.qty, 0) AS stock_qty, price.Price AS price
       ${ITEM_FROM}
       WHERE ${STORE_WHERE}`,
      [TEMP_CATEGORY_ID, SERVICE_KIND],
    );

    return rows.map(
      (row): ICatalogSearchRow => ({
        id: row.Item_id,
        categoryId: row.Category_id,
        inStock: Number(row.stock_qty) > 0,
        grade: toGradeNumber(row.Dasaran),
        publisher: emptyToNull(row.Produced_by),
        finalPrice: toFinalPrice(
          row.price === null ? null : Number(row.price),
          Number(row.Discount_percent),
        ),
        barcode: row.Bar_code,
        name: row.Item_name,
        details: [row.Autor, row.Produced_by, row.Explanation, row.Tarberak]
          .filter(Boolean)
          .join(" "),
      }),
    );
  },

  getFacets: async () => {
    const [rows] = await getDb().query<IFacetRow[]>(
      `SELECT i.Dasaran, i.Produced_by, COUNT(*) AS item_count
       ${ITEM_FROM}
       WHERE ${STORE_WHERE}
       GROUP BY i.Dasaran, i.Produced_by`,
      [TEMP_CATEGORY_ID, SERVICE_KIND],
    );

    const grades = new Map<number, number>();
    const publishers = new Map<string, number>();
    for (const row of rows) {
      const count = Number(row.item_count);
      const grade = toGradeNumber(row.Dasaran);
      const publisher = emptyToNull(row.Produced_by);
      if (grade !== null) {
        grades.set(grade, (grades.get(grade) ?? 0) + count);
      }
      if (publisher !== null) {
        publishers.set(publisher, (publishers.get(publisher) ?? 0) + count);
      }
    }

    return {
      grades: [...grades].map(([grade, count]) => ({ grade, count })).sort((a, b) => a.grade - b.grade),
      publishers: [...publishers]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    } satisfies ICatalogFacets;
  },
};
