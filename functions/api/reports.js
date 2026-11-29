import { getSession, json } from "../_lib/auth.js";

const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
const clampDate = (value, fallback) => validDate(value) ? value : fallback;

export async function onRequestGet({ request, env }) {
  const user = await getSession(request, env);
  if (!user) return json({ ok: false, error: "Login required." }, 401);
  const url = new URL(request.url);
  const today = new Date().toISOString().slice(0, 10);
  const from = clampDate(url.searchParams.get("from"), today.slice(0, 8) + "01");
  const to = clampDate(url.searchParams.get("to"), today);
  if (from > to) return json({ ok: false, error: "शुरुआती तारीख अंतिम तारीख से आगे नहीं हो सकती।" }, 400);

  try {
    const [purchase, sales, expenses, commission, purchaseRows, salesRows, expenseRows, commissionRows, farmerDue, millerDue, stock] = await Promise.all([
      env.DB.prepare("SELECT COALESCE(SUM(total_amount),0) AS amount, COALESCE(SUM(payable_amount),0) AS payable, COALESCE(SUM(paid_amount),0) AS paid, COUNT(*) AS entries, COALESCE(SUM(net_weight),0) AS quantity_q FROM purchases WHERE shop_id=? AND purchase_date BETWEEN ? AND ?").bind(user.shopId, from, to).first(),
      env.DB.prepare("SELECT COALESCE(SUM(s.gross_amount),0) AS amount, COUNT(*) AS entries, COALESCE(SUM(s.quantity_kg),0) AS quantity_kg FROM sales s JOIN deals d ON d.id=s.deal_id WHERE d.shop_id=? AND date(s.created_at) BETWEEN ? AND ?").bind(user.shopId, from, to).first(),
      env.DB.prepare("SELECT COALESCE(SUM(amount),0) AS amount, COUNT(*) AS entries FROM expenses WHERE shop_id=? AND expense_date BETWEEN ? AND ?").bind(user.shopId, from, to).first(),
      env.DB.prepare("SELECT COALESCE(SUM(cc.total_commission),0) AS amount, COUNT(*) AS entries FROM commission_calculations cc WHERE cc.shop_id=? AND date(cc.calculated_at) BETWEEN ? AND ?").bind(user.shopId, from, to).first(),
      env.DB.prepare(`SELECT p.id,p.purchase_date,p.bags,p.net_weight,p.purchase_rate,p.total_amount,p.payable_amount,p.paid_amount,p.balance_amount,d.deal_no,c.name AS crop_name,pa.name AS farmer_name,d.deal_type
        FROM purchases p JOIN deals d ON d.id=p.deal_id AND d.shop_id=p.shop_id
        LEFT JOIN crops c ON c.id=p.crop_id AND c.shop_id=p.shop_id
        LEFT JOIN parties pa ON pa.id=p.farmer_id AND pa.shop_id=p.shop_id
        WHERE p.shop_id=? AND p.purchase_date BETWEEN ? AND ? ORDER BY p.purchase_date DESC,p.created_at DESC LIMIT 500`).bind(user.shopId, from, to).all(),
      env.DB.prepare(`SELECT s.deal_id,s.quantity_kg,s.rate_per_quintal,s.gross_amount,s.created_at,d.deal_no,d.deal_type,c.name AS crop_name,pa.name AS miller_name
        FROM sales s JOIN deals d ON d.id=s.deal_id
        LEFT JOIN crops c ON c.id=s.crop_id AND c.shop_id=d.shop_id
        LEFT JOIN parties pa ON pa.id=s.miller_id AND pa.shop_id=d.shop_id
        WHERE d.shop_id=? AND date(s.created_at) BETWEEN ? AND ? ORDER BY s.created_at DESC LIMIT 500`).bind(user.shopId, from, to).all(),
      env.DB.prepare(`SELECT e.id,e.expense_no,e.expense_date,e.expense_category,e.description,e.amount,e.payment_method,e.deal_id,d.deal_no
        FROM expenses e LEFT JOIN deals d ON d.id=e.deal_id AND d.shop_id=e.shop_id
        WHERE e.shop_id=? AND e.expense_date BETWEEN ? AND ? ORDER BY e.expense_date DESC,e.created_at DESC LIMIT 500`).bind(user.shopId, from, to).all(),
      env.DB.prepare(`SELECT cc.id,cc.deal_id,cc.weight_quintals,cc.fixed_commission,cc.percentage_commission,cc.total_commission,cc.calculated_at,d.deal_no,pa.name AS miller_name,c.name AS crop_name
        FROM commission_calculations cc JOIN deals d ON d.id=cc.deal_id AND d.shop_id=cc.shop_id
        LEFT JOIN parties pa ON pa.id=d.miller_id AND pa.shop_id=d.shop_id
        LEFT JOIN crops c ON c.id=d.crop_id AND c.shop_id=d.shop_id
        WHERE cc.shop_id=? AND date(cc.calculated_at) BETWEEN ? AND ? ORDER BY cc.calculated_at DESC LIMIT 500`).bind(user.shopId, from, to).all(),
      env.DB.prepare(`SELECT COALESCE(SUM(balance_amount),0) AS amount, COUNT(DISTINCT farmer_id) AS parties
        FROM purchases WHERE shop_id=? AND balance_amount>0`).bind(user.shopId).first(),
      env.DB.prepare(`SELECT a.account_code,COALESCE(SUM(jl.debit-jl.credit),0) AS balance
        FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_entry_id
        JOIN ledger_accounts a ON a.id=jl.account_id
        WHERE je.shop_id=? AND je.status='posted' AND a.account_code IN ('1101','1105')
        GROUP BY a.account_code`).bind(user.shopId).all(),
      env.DB.prepare(`SELECT COALESCE(SUM(available_kg),0) AS total_kg,
        COALESCE(SUM(CASE WHEN owner_type='own_stock' THEN available_kg ELSE 0 END),0) AS own_kg,
        COALESCE(SUM(CASE WHEN owner_type='commission_stock' THEN available_kg ELSE 0 END),0) AS commission_kg
        FROM stock_lots WHERE shop_id=? AND status='available'`).bind(user.shopId).first()
    ]);

    const millerBalances = millerDue.results || [];
    const millerSalesDue = millerBalances.filter(x => x.account_code === "1101").reduce((n, x) => n + Number(x.balance || 0), 0);
    const millerCommissionDue = millerBalances.filter(x => x.account_code === "1105").reduce((n, x) => n + Number(x.balance || 0), 0);
    return json({
      ok: true, from, to,
      summary: {
        purchaseAmount: Number(purchase?.amount || 0), purchasePayable: Number(purchase?.payable || 0),
        purchasePaid: Number(purchase?.paid || 0), purchaseEntries: Number(purchase?.entries || 0),
        purchaseQuantityQ: Number(purchase?.quantity_q || 0),
        salesAmount: Number(sales?.amount || 0), salesEntries: Number(sales?.entries || 0),
        salesQuantityQ: Number(sales?.quantity_kg || 0) / 100,
        expenseAmount: Number(expenses?.amount || 0), expenseEntries: Number(expenses?.entries || 0),
        commissionAmount: Number(commission?.amount || 0), commissionEntries: Number(commission?.entries || 0),
        farmerDue: Number(farmerDue?.amount || 0), farmerDueParties: Number(farmerDue?.parties || 0),
        millerSalesDue, millerCommissionDue, millerTotalDue: millerSalesDue + millerCommissionDue,
        stockKg: Number(stock?.total_kg || 0), ownStockKg: Number(stock?.own_kg || 0), commissionStockKg: Number(stock?.commission_kg || 0)
      },
      purchases: purchaseRows.results || [], sales: salesRows.results || [],
      expenses: expenseRows.results || [], commissions: commissionRows.results || []
    });
  } catch (error) {
    console.error("Reports GET failed:", error);
    return json({ ok: false, error: "रिपोर्ट डेटा लोड नहीं हुआ।", detail: String(error?.message || error).slice(0, 350) }, 503);
  }
}
