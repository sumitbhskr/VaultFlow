/**
 * ──────────────────────────────────────────
 *  TRANSACTIONS PAGE
 *  pages/TransactionsPage.jsx
 * ──────────────────────────────────────────
 */
import { useEffect, useState, useMemo } from "react";
import { useAccounts, useTransactions } from "../hooks";
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Modal,
  CopyBadge,
  Spinner,
} from "../components/ui";
import { formatCurrency, formatDateTime, shortId, timeAgo } from "../utils";

export default function TransactionsPage() {
  const { accounts, fetchAccounts } = useAccounts();
  const { transactions, loadTransactions } = useTransactions();

  const [filterAccount, setFilterAccount] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchAccounts();
    loadTransactions();
  }, []);

  /* Filtered list */
  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filterAccount)
      list = list.filter(
        (t) => t.fromAccount === filterAccount || t.toAccount === filterAccount,
      );
    if (filterStatus) list = list.filter((t) => t.status === filterStatus);
    return list;
  }, [transactions, filterAccount, filterStatus]);

  const selectedTxn = transactions.find((t) => t._id === selected);

  return (
    <div className="page-content animate-fadeIn">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-section-title">Transactions</h2>
          <p style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 3 }}>
            {transactions.length} total · {filtered.length} shown
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <Card style={{ marginBottom: 20 }}>
        <CardBody style={{ padding: "14px 24px" }}>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <select
              className="form-control form-select"
              style={{ width: "auto", padding: "7px 12px", fontSize: 12.5 }}
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
            >
              <option value="">All Accounts</option>
              {accounts.map((a) => (
                <option key={a._id} value={a._id}>
                  ···{a._id.slice(-8).toUpperCase()}
                </option>
              ))}
            </select>

            <select
              className="form-control form-select"
              style={{ width: "auto", padding: "7px 12px", fontSize: 12.5 }}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>

            {(filterAccount || filterStatus) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterAccount("");
                  setFilterStatus("");
                }}
              >
                Clear Filters ✕
              </Button>
            )}

            <div
              style={{
                marginLeft: "auto",
                fontSize: 11,
                color: "var(--text-3)",
                fontFamily: "DM Mono, monospace",
              }}
            >
              {filtered.length} result{filtered.length !== 1 ? "s" : ""}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Table */}
      <Card>
        {filtered.length === 0 ? (
          <CardBody>
            <EmptyState
              icon="⇄"
              title={
                transactions.length === 0
                  ? "No transactions yet"
                  : "No matches found"
              }
              description={
                transactions.length === 0
                  ? "Make a transfer to see transactions here"
                  : "Try changing your filters"
              }
            />
          </CardBody>
        ) : (
          <div className="table-wrapper">
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((txn) => (
                  <tr
                    key={txn._id}
                    onClick={() => setSelected(txn._id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <span
                        style={{
                          fontFamily: "DM Mono, monospace",
                          fontSize: 11,
                          color: "var(--text-3)",
                        }}
                      >
                        ···{(txn._id || "").slice(-10).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontFamily: "DM Mono, monospace",
                          fontSize: 11.5,
                          color: "var(--text-2)",
                        }}
                      >
                        ···{(txn.fromAccount || "").slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontFamily: "DM Mono, monospace",
                          fontSize: 11.5,
                          color: "var(--text-3)",
                        }}
                      >
                        ···{(txn.toAccount || "").slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className="amount-debit">
                        −{formatCurrency(txn.amount)}
                      </span>
                    </td>
                    <td>
                      <Badge status={txn.status} />
                    </td>
                    <td>
                      <span
                        style={{
                          fontFamily: "DM Mono, monospace",
                          fontSize: 11,
                          color: "var(--text-3)",
                        }}
                      >
                        {timeAgo(txn._localTime || txn.createdAt)}
                      </span>
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(txn._id);
                        }}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Detail Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Transaction Detail"
        subtitle="Full transaction information"
      >
        {selectedTxn && (
          <>
            <div className="modal-body">
              <div className="txn-detail-grid">
                <TxnDetailRow
                  label="Transaction ID"
                  value={selectedTxn._id}
                  copyable
                />
                <TxnDetailRow
                  label="Status"
                  value={<Badge status={selectedTxn.status} />}
                />
                <TxnDetailRow
                  label="Amount"
                  value={
                    <span className="amount-debit">
                      {formatCurrency(selectedTxn.amount)}
                    </span>
                  }
                />
                <TxnDetailRow
                  label="Date & Time"
                  value={formatDateTime(
                    selectedTxn._localTime || selectedTxn.createdAt,
                  )}
                  mono
                />
                <TxnDetailRow
                  label="From Account"
                  value={selectedTxn.fromAccount}
                  copyable
                />
                <TxnDetailRow
                  label="To Account"
                  value={selectedTxn.toAccount}
                  copyable
                />
                <TxnDetailRow
                  label="Idempotency Key"
                  value={selectedTxn.idempotencyKey}
                  mono
                />
              </div>

              {/* Ledger impact */}
              <div
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r-md)",
                  padding: 16,
                  marginTop: 20,
                }}
              >
                <p
                  style={{
                    fontSize: 10,
                    fontFamily: "DM Mono, monospace",
                    color: "var(--text-3)",
                    textTransform: "uppercase",
                    letterSpacing: "1.5px",
                    marginBottom: 14,
                  }}
                >
                  Ledger Impact (Double-Entry)
                </p>
                <div className="ledger-row" style={{ paddingBottom: 12 }}>
                  <div className="ledger-icon ledger-icon--debit">↑</div>
                  <div className="ledger-info">
                    <div className="ledger-desc">DEBIT — Sender</div>
                    <div className="ledger-meta">
                      ···{selectedTxn.fromAccount.slice(-12).toUpperCase()}
                    </div>
                  </div>
                  <div className="amount-debit">
                    −{formatCurrency(selectedTxn.amount)}
                  </div>
                </div>
                <div
                  className="ledger-row"
                  style={{ borderBottom: "none", paddingTop: 12 }}
                >
                  <div className="ledger-icon ledger-icon--credit">↓</div>
                  <div className="ledger-info">
                    <div className="ledger-desc">CREDIT — Receiver</div>
                    <div className="ledger-meta">
                      ···{selectedTxn.toAccount.slice(-12).toUpperCase()}
                    </div>
                  </div>
                  <div className="amount-credit">
                    +{formatCurrency(selectedTxn.amount)}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  await navigator.clipboard
                    .writeText(selectedTxn._id)
                    .catch(() => {});
                  const { default: toast } = await import("react-hot-toast");
                  toast.success("Transaction ID copied!");
                }}
              >
                Copy ID ⧉
              </Button>
              <Button variant="ghost" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function TxnDetailRow({ label, value, copyable, mono }) {
  return (
    <div>
      <div
        style={{
          fontSize: 10,
          color: "var(--text-3)",
          fontFamily: "DM Mono, monospace",
          textTransform: "uppercase",
          letterSpacing: "1.2px",
          marginBottom: 5,
        }}
      >
        {label}
      </div>
      {copyable ? (
        <CopyBadge text={value} display={value} />
      ) : (
        <div
          style={{
            fontSize: 12,
            color: "var(--text-2)",
            wordBreak: "break-all",
            fontFamily: mono ? "DM Mono, monospace" : undefined,
          }}
        >
          {value}
        </div>
      )}
    </div>
  );
}
