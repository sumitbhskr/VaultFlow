/**
 * ──────────────────────────────────────────
 *  ACCOUNTS PAGE  —  pages/AccountsPage.jsx
 * ──────────────────────────────────────────
 */
import { useEffect, useState } from "react";
import { useAccounts, useTransactions } from "../hooks";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardBody,
  EmptyState,
  Spinner,
  CopyBadge,
} from "../components/ui";
import {
  formatCurrency,
  shortId,
  maskedAccount,
  formatDateTime,
} from "../utils";
import toast from "react-hot-toast";

export default function AccountsPage() {
  const { accounts, loading, fetchAccounts, createAccount } = useAccounts();
  const { transactions, loadTransactions } = useTransactions();

  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchAccounts();
    loadTransactions();
  }, []);

  async function handleCreate() {
    setCreating(true);
    await createAccount();
    setCreating(false);
  }

  const selectedAcc = accounts.find((a) => a._id === selected);
  const relatedTxns = transactions.filter(
    (t) => t.fromAccount === selected || t.toAccount === selected,
  );

  return (
    <div className="page-content animate-fadeIn">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-section-title">Your Accounts</h2>
          <p style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 3 }}>
            {accounts.length} account{accounts.length !== 1 ? "s" : ""} · Click
            a card to view details
          </p>
        </div>
        <Button variant="primary" onClick={handleCreate} loading={creating}>
          + New Account
        </Button>
      </div>

      {/* Cards grid */}
      {loading ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "40px 0",
            color: "var(--text-2)",
          }}
        >
          <Spinner /> Loading accounts...
        </div>
      ) : (
        <div className="account-cards">
          {accounts.map((acc, i) => (
            <AccountCard
              key={acc._id}
              account={acc}
              selected={selected === acc._id}
              onClick={() => setSelected(selected === acc._id ? null : acc._id)}
              delay={i * 0.06}
            />
          ))}

          {/* Add new card */}
          <button
            className="account-card account-card--new"
            onClick={handleCreate}
            disabled={creating}
          >
            <div className="account-card-add-icon">+</div>
            <div
              style={{
                fontFamily: "Syne, sans-serif",
                fontSize: 14,
                fontWeight: 600,
                color: "var(--text-2)",
              }}
            >
              New Account
            </div>
          </button>
        </div>
      )}

      {/* Detail panel */}
      {selected && selectedAcc && (
        <div className="animate-fadeUp" style={{ marginTop: 28 }}>
          <Card>
            <CardHeader
              title={`Account ··· ${selectedAcc._id.slice(-12).toUpperCase()}`}
              subtitle="Ledger entries for this account"
              action={
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Badge status={selectedAcc.status} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelected(null)}
                  >
                    ✕ Close
                  </Button>
                </div>
              }
            />
            <CardBody>
              {/* Account Info Row */}
              <div className="account-detail-grid">
                <DetailItem label="Balance">
                  <span
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontSize: 22,
                      fontWeight: 800,
                      color: "var(--green)",
                    }}
                  >
                    {formatCurrency(selectedAcc.balance)}
                  </span>
                </DetailItem>
                <DetailItem label="Account ID">
                  <CopyBadge text={selectedAcc._id} display={selectedAcc._id} />
                </DetailItem>
                <DetailItem label="Currency">
                  <span
                    style={{
                      fontFamily: "DM Mono, monospace",
                      color: "var(--text-2)",
                    }}
                  >
                    {selectedAcc.currency}
                  </span>
                </DetailItem>
                <DetailItem label="Created">
                  <span
                    style={{
                      fontFamily: "DM Mono, monospace",
                      fontSize: 12,
                      color: "var(--text-2)",
                    }}
                  >
                    {formatDateTime(selectedAcc.createdAt)}
                  </span>
                </DetailItem>
              </div>

              <div className="divider" />

              {/* Ledger Entries */}
              <p
                style={{
                  fontSize: 10.5,
                  fontFamily: "DM Mono, monospace",
                  color: "var(--text-3)",
                  textTransform: "uppercase",
                  letterSpacing: "1.5px",
                  marginBottom: 14,
                }}
              >
                Ledger Entries
              </p>

              {relatedTxns.length === 0 ? (
                <EmptyState
                  icon="📒"
                  title="No entries yet"
                  description="Make a transaction to see ledger entries here"
                />
              ) : (
                relatedTxns.map((txn) => {
                  const isDebit = txn.fromAccount === selected;
                  return (
                    <div key={txn._id} className="ledger-row">
                      <div
                        className={`ledger-icon ledger-icon--${isDebit ? "debit" : "credit"}`}
                      >
                        {isDebit ? "↑" : "↓"}
                      </div>
                      <div className="ledger-info">
                        <div className="ledger-desc">
                          {isDebit ? "Sent to" : "Received from"}{" "}
                          {shortId(isDebit ? txn.toAccount : txn.fromAccount)}
                        </div>
                        <div className="ledger-meta">
                          TXN: {shortId(txn._id, 12)} ·{" "}
                          {formatDateTime(txn._localTime || txn.createdAt)}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div
                          className={isDebit ? "amount-debit" : "amount-credit"}
                        >
                          {isDebit ? "−" : "+"}
                          {formatCurrency(txn.amount)}
                        </div>
                        <div style={{ marginTop: 3 }}>
                          <Badge status={txn.status} />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ── Account Card ── */
function AccountCard({ account, selected, onClick, delay }) {
  return (
    <div
      className={`account-card animate-fadeUp ${selected ? "account-card--selected" : ""}`}
      style={{ animationDelay: `${delay}s`, cursor: "pointer" }}
      onClick={onClick}
    >
      <div className="account-card-bg" />

      {/* Chip */}
      <div className="account-chip">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="account-chip-cell" />
        ))}
      </div>

      <div className="account-card-number">{maskedAccount(account._id)}</div>

      <div className="account-card-balance">
        {formatCurrency(account.balance)}
      </div>
      <div className="account-card-currency">INDIAN RUPEE · INR</div>

      <div className="account-card-footer">
        <div>
          <div className="account-card-label">Status</div>
          <div>
            <Badge status={account.status} />
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="account-card-label">ID</div>
          <CopyBadge
            text={account._id}
            display={`···${account._id.slice(-8).toUpperCase()}`}
          />
        </div>
      </div>
    </div>
  );
}

/* ── Detail Item ── */
function DetailItem({ label, children }) {
  return (
    <div>
      <div
        style={{
          fontSize: 10,
          color: "var(--text-3)",
          fontFamily: "DM Mono, monospace",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}
