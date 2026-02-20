/**
 * ──────────────────────────────────────────
 *  DASHBOARD PAGE  —  pages/DashboardPage.jsx
 * ──────────────────────────────────────────
 */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAccounts, useTransactions } from "../hooks";
import {
  StatCard,
  Card,
  CardHeader,
  CardBody,
  Badge,
  EmptyState,
  SkeletonRow,
  Button,
} from "../components/ui";
import { formatCurrency, formatDateTime, shortId, timeAgo } from "../utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/* Fake chart data — shows ledger credit/debit over last 7 days */
function buildChartData(transactions) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      day: d.toLocaleDateString("en-IN", { weekday: "short" }),
      credit: 0,
      debit: 0,
    };
  });
  transactions.forEach((t) => {
    const idx = days.findIndex((d) => {
      const txDate = new Date(t._localTime || t.createdAt);
      return d.day === txDate.toLocaleDateString("en-IN", { weekday: "short" });
    });
    if (idx !== -1 && t.status === "COMPLETED") {
      days[idx].debit += t.amount;
    }
  });
  return days;
}

/* Custom Tooltip */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-strong)",
        borderRadius: 10,
        padding: "10px 14px",
        fontSize: 12,
      }}
    >
      <p
        style={{
          color: "var(--text-2)",
          marginBottom: 4,
          fontFamily: "DM Mono, monospace",
        }}
      >
        {label}
      </p>
      <p style={{ color: "var(--red)", fontFamily: "DM Mono, monospace" }}>
        Debit: {formatCurrency(payload[0]?.value)}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const {
    accounts,
    loading: accLoading,
    fetchAccounts,
    totalBalance,
    activeAccounts,
  } = useAccounts();
  const { transactions, loadTransactions } = useTransactions();

  useEffect(() => {
    fetchAccounts();
    loadTransactions();
  }, []);

  const chartData = buildChartData(transactions);
  const recentTxns = transactions.slice(0, 6);
  const completedTxns = transactions.filter((t) => t.status === "COMPLETED");
  const totalSent = completedTxns.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="page-content animate-fadeIn">
      {/* ── Welcome ── */}
      <div style={{ marginBottom: 24 }}>
        <h2
          style={{
            fontFamily: "Syne, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            marginBottom: 2,
          }}
        >
          Good day, {user?.name?.split(" ")[0]} 👋
        </h2>
        <p style={{ color: "var(--text-2)", fontSize: 13 }}>
          Here&apos;s your financial overview for today
        </p>
      </div>

      {/* ── Stats Grid ── */}
      <div className="stats-grid">
        <StatCard
          icon="◈"
          label="Total Accounts"
          accent="gold"
          delay={0.05}
          value={accLoading ? "—" : accounts.length}
          trend={`${activeAccounts.length} active`}
          trendUp
        />
        <StatCard
          icon="₹"
          label="Total Balance"
          accent="green"
          delay={0.1}
          value={accLoading ? "—" : formatCurrency(totalBalance)}
        />
        <StatCard
          icon="↑"
          label="Total Sent"
          accent="red"
          delay={0.15}
          value={formatCurrency(totalSent)}
          trend={`${completedTxns.length} transfers`}
          trendUp={false}
        />
        <StatCard
          icon="⇄"
          label="Transactions"
          accent="gold"
          delay={0.2}
          value={transactions.length}
          trend="Session"
          trendUp
        />
      </div>

      {/* ── Chart + Recent ── */}
      <div className="grid-2-1">
        {/* Area Chart */}
        <Card>
          <CardHeader
            title="Transfer Activity"
            subtitle="Last 7 days debit flow"
          />
          <CardBody>
            {transactions.length === 0 ? (
              <EmptyState
                icon="📊"
                title="No data yet"
                description="Make transfers to see chart activity"
              />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart
                  data={chartData}
                  margin={{ top: 4, right: 4, bottom: 0, left: -20 }}
                >
                  <defs>
                    <linearGradient id="debitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--gold)"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--gold)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    tick={{
                      fontSize: 10,
                      fill: "var(--text-3)",
                      fontFamily: "DM Mono",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fontSize: 10,
                      fill: "var(--text-3)",
                      fontFamily: "DM Mono",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ stroke: "var(--border-strong)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="debit"
                    stroke="var(--gold)"
                    strokeWidth={2}
                    fill="url(#debitGrad)"
                    dot={false}
                    activeDot={{ r: 4, fill: "var(--gold)", strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>

        {/* Account List */}
        <Card>
          <CardHeader
            title="Accounts"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/accounts")}
              >
                View All →
              </Button>
            }
          />
          <CardBody style={{ padding: "8px 24px" }}>
            {accLoading ? (
              <SkeletonRow rows={3} />
            ) : accounts.length === 0 ? (
              <EmptyState
                icon="◈"
                title="No accounts yet"
                description="Create your first account"
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate("/accounts")}
                  >
                    + Create
                  </Button>
                }
              />
            ) : (
              accounts.slice(0, 4).map((acc) => (
                <div
                  key={acc._id}
                  className="ledger-row"
                  onClick={() => navigate("/accounts")}
                  style={{ cursor: "pointer" }}
                >
                  <div className="ledger-icon ledger-icon--credit">◈</div>
                  <div className="ledger-info">
                    <div className="ledger-desc">{shortId(acc._id)}</div>
                    <div className="ledger-meta">
                      {acc.currency} · {acc.status}
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontSize: 14,
                      fontWeight: 700,
                      color: "var(--green)",
                    }}
                  >
                    {formatCurrency(acc.balance)}
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {/* ── Recent Transactions ── */}
      <Card style={{ marginTop: 20 }}>
        <CardHeader
          title="Recent Transactions"
          subtitle="Latest activity across all accounts"
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/transactions")}
            >
              View All →
            </Button>
          }
        />
        <CardBody style={{ padding: "4px 24px" }}>
          {recentTxns.length === 0 ? (
            <EmptyState
              icon="⇄"
              title="No transactions yet"
              description="Make your first transfer to see activity"
            />
          ) : (
            recentTxns.map((txn) => (
              <div key={txn._id} className="ledger-row">
                <div
                  className={`ledger-icon ledger-icon--${txn.status === "COMPLETED" ? "credit" : "debit"}`}
                >
                  {txn.status === "COMPLETED"
                    ? "↑"
                    : txn.status === "PENDING"
                      ? "◌"
                      : "✕"}
                </div>
                <div className="ledger-info">
                  <div className="ledger-desc">
                    Transfer to {shortId(txn.toAccount)}
                  </div>
                  <div className="ledger-meta">
                    {timeAgo(txn._localTime || txn.createdAt)}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="amount-debit" style={{ marginBottom: 3 }}>
                    −{formatCurrency(txn.amount)}
                  </div>
                  <Badge status={txn.status} />
                </div>
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </div>
  );
}
