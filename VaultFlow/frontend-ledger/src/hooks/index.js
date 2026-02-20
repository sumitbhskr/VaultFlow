/**
 * ──────────────────────────────────────────
 *  CUSTOM HOOKS  —  hooks/useAccounts.js
 * ──────────────────────────────────────────
 */
import { useState, useCallback } from "react";
import { accountAPI } from "../services/api";
import toast from "react-hot-toast";

export function useAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  /* Fetch all accounts + balances */
  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await accountAPI.getAll();
      const accs = data.accounts || [];

      // Fetch balance for each account in parallel
      const withBalances = await Promise.all(
        accs.map(async (acc) => {
          try {
            const res = await accountAPI.getBalance(acc._id);
            return { ...acc, balance: res.data.balance ?? 0 };
          } catch {
            return { ...acc, balance: 0 };
          }
        }),
      );
      setAccounts(withBalances);
    } catch (err) {
      toast.error("Could not load accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  /* Create new account */
  const createAccount = useCallback(async () => {
    const toastId = toast.loading("Creating account...");
    try {
      const { data } = await accountAPI.create();
      const newAcc = { ...data.account, balance: 0 };
      setAccounts((prev) => [...prev, newAcc]);
      toast.success(
        `Account created! ID: ${newAcc._id.slice(-8).toUpperCase()}`,
        { id: toastId },
      );
      return { success: true, account: newAcc };
    } catch (err) {
      const msg = err.response?.data?.message || "Could not create account";
      toast.error(msg, { id: toastId });
      return { success: false };
    }
  }, []);

  /* Refresh single account balance */
  const refreshBalance = useCallback(async (accountId) => {
    try {
      const { data } = await accountAPI.getBalance(accountId);
      setAccounts((prev) =>
        prev.map((a) =>
          a._id === accountId ? { ...a, balance: data.balance ?? 0 } : a,
        ),
      );
    } catch {}
  }, []);

  const totalBalance = accounts.reduce((s, a) => s + (a.balance || 0), 0);
  const activeAccounts = accounts.filter((a) => a.status === "ACTIVE");

  return {
    accounts,
    loading,
    fetchAccounts,
    createAccount,
    refreshBalance,
    totalBalance,
    activeAccounts,
  };
}

/**
 * ──────────────────────────────────────────
 *  CUSTOM HOOKS  —  hooks/useTransactions.js
 * ──────────────────────────────────────────
 */
import { transactionAPI } from "../services/api";

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  /* Load from session storage (backend has no GET /transactions yet) */
  const loadTransactions = useCallback(() => {
    try {
      const stored = sessionStorage.getItem("ledger_txns");
      if (stored) setTransactions(JSON.parse(stored));
    } catch {}
  }, []);

  /* Create transaction */
  const createTransaction = useCallback(async (payload) => {
    setSubmitting(true);
    const toastId = toast.loading("Processing transfer...");
    try {
      const { data } = await transactionAPI.create(payload);
      const newTxn = {
        ...data.transaction,
        _localTime: new Date().toISOString(),
        idempotencyKey: payload.idempotencyKey,
      };
      setTransactions((prev) => {
        const updated = [newTxn, ...prev];
        sessionStorage.setItem("ledger_txns", JSON.stringify(updated));
        return updated;
      });
      toast.success(
        `₹${Number(payload.amount).toLocaleString("en-IN")} transferred successfully!`,
        { id: toastId },
      );
      return { success: true, transaction: newTxn };
    } catch (err) {
      const msg =
        err.response?.data?.message || "Transfer failed. Please retry.";
      toast.error(msg, { id: toastId });
      return { success: false, message: msg };
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { transactions, submitting, loadTransactions, createTransaction };
}
