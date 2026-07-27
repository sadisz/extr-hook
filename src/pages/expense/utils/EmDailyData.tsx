export interface Transaction {
  uid: number;
  type: "income" | "expense";
  title: string;
  amount: number;
  category: string;
  date: string;
  category_id: number;
}

export type NeuroPage = {
  D: string[];
  I: number[];
  E: number[];
};

export function EmDailyData(
  transactions: Transaction[]
): NeuroPage {
  const totals: Record<
    string,
    {
      income: number;
      expense: number;
    }
  > = {};

  for (const t of transactions) {
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime())) continue;

    const day = String(d.getDate()).padStart(2, "0");

    if (!totals[day]) {
      totals[day] = {
        income: 0,
        expense: 0,
      };
    }

    if (t.type === "income") {
      totals[day].income += t.amount;
    } else {
      totals[day].expense += t.amount;
    }
  }

  return {
    D: Array.from({ length: 31 }, (_, i) =>
      String(i + 1).padStart(2, "0")
    ),
    I: Array.from({ length: 31 }, (_, i) => {
      const day = String(i + 1).padStart(2, "0");
      return totals[day]?.income ?? 0;
    }),
    E: Array.from({ length: 31 }, (_, i) => {
      const day = String(i + 1).padStart(2, "0");
      return totals[day]?.expense ?? 0;
    }),
  };
}