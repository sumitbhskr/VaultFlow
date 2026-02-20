/**
 * ──────────────────────────────────────────
 *  TRANSFER MODAL
 *  components/transactions/TransferModal.jsx
 * ──────────────────────────────────────────
 */
import { useState, useEffect } from "react";
import { useAccounts, useTransactions } from "../../hooks";
import { Modal, Button, Input, Select } from "../ui";
import { generateUUID, formatCurrency } from "../../utils";

const QUICK_AMOUNTS = [100, 500, 1000, 5000, 10000];

export default function TransferModal({ open, onClose }) {
  const { accounts, fetchAccounts, refreshBalance } = useAccounts();
  const { createTransaction, submitting } = useTransactions();

  const [form, setForm] = useState({
    fromAccount: "",
    toAccount: "",
    amount: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) fetchAccounts();
  }, [open]);

  const selectedAccount = accounts.find((a) => a._id === form.fromAccount);
  const afterBalance = selectedAccount
    ? selectedAccount.balance - Number(form.amount || 0)
    : null;

  function validate() {
    const e = {};
    if (!form.fromAccount) e.fromAccount = "Select a source account";
    if (!form.toAccount) e.toAccount = "Enter destination account ID";
    if (form.toAccount?.length !== 24)
      e.toAccount = "Account ID must be 24 characters";
    if (form.fromAccount === form.toAccount)
      e.toAccount = "Source and destination cannot be same";
    if (!form.amount || Number(form.amount) <= 0)
      e.amount = "Enter a valid amount";
    if (selectedAccount && selectedAccount.balance < Number(form.amount))
      e.amount = `Insufficient balance. Available: ${formatCurrency(selectedAccount.balance)}`;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const result = await createTransaction({
      fromAccount: form.fromAccount,
      toAccount: form.toAccount,
      amount: Number(form.amount),
      idempotencyKey: generateUUID(),
    });

    if (result.success) {
      await refreshBalance(form.fromAccount);
      setForm({ fromAccount: "", toAccount: "", amount: "" });
      setErrors({});
      onClose();
    }
  }

  function handleClose() {
    setForm({ fromAccount: "", toAccount: "", amount: "" });
    setErrors({});
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="New Transfer"
      subtitle="Move funds between accounts securely"
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          {/* From */}
          <Select
            label="From Account"
            value={form.fromAccount}
            onChange={(e) => setForm({ ...form, fromAccount: e.target.value })}
            error={errors.fromAccount}
          >
            <option value="">Select source account...</option>
            {accounts.map((acc) => (
              <option key={acc._id} value={acc._id}>
                ···{acc._id.slice(-8).toUpperCase()} —{" "}
                {formatCurrency(acc.balance)}
              </option>
            ))}
          </Select>

          {/* Arrow */}
          <div
            style={{
              textAlign: "center",
              margin: "-4px 0 4px",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--gold)",
                fontSize: 14,
              }}
            >
              ↓
            </div>
          </div>

          {/* To */}
          <Input
            label="To Account ID"
            placeholder="Enter destination account ID (24 chars)"
            value={form.toAccount}
            onChange={(e) => setForm({ ...form, toAccount: e.target.value })}
            error={errors.toAccount}
            hint="Ask recipient for their 24-character Account ID"
            maxLength={24}
          />

          {/* Amount */}
          <div className="form-group">
            <label className="form-label">Amount (INR)</label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-3)",
                  fontFamily: "DM Mono, monospace",
                  fontSize: 13,
                }}
              >
                ₹
              </span>
              <input
                type="number"
                className={`form-control${errors.amount ? " form-control--error" : ""}`}
                style={{ paddingLeft: 28 }}
                placeholder="0.00"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            {errors.amount && <p className="form-error">{errors.amount}</p>}

            {/* Quick amounts */}
            <div className="amount-pills">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="amount-pill"
                  onClick={() => setForm({ ...form, amount: String(amt) })}
                >
                  ₹{amt.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          </div>

          {/* Balance preview */}
          {selectedAccount && form.amount && (
            <div className="balance-preview">
              <div className="balance-preview-row">
                <span>Available Balance</span>
                <span
                  style={{
                    color: "var(--green)",
                    fontFamily: "DM Mono, monospace",
                  }}
                >
                  {formatCurrency(selectedAccount.balance)}
                </span>
              </div>
              <div
                className="balance-preview-row"
                style={{
                  marginTop: 8,
                  paddingTop: 8,
                  borderTop: "1px solid var(--border)",
                }}
              >
                <span>After Transfer</span>
                <span
                  style={{
                    fontFamily: "DM Mono, monospace",
                    color: afterBalance < 0 ? "var(--red)" : "var(--text-2)",
                  }}
                >
                  {formatCurrency(Math.max(0, afterBalance))}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <Button variant="ghost" type="button" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            loading={submitting}
            style={{ minWidth: 160 }}
          >
            ↑ Confirm Transfer
          </Button>
        </div>
      </form>
    </Modal>
  );
}
