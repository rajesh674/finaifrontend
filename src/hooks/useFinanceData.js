import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addTransaction as addTransactionAction,
  clearFinanceError,
  clearImportPreview,
  confirmTransactionImport,
  deleteTransaction as deleteTransactionAction,
  loadFinanceData,
  previewTransactionImport,
} from "../store/financeSlice";

export function useFinanceData() {
  const dispatch = useDispatch();
  const {
    summary,
    transactions,
    loading,
    saving,
    deletingId,
    error,
    importPreview,
    importLoading,
    importing,
  } = useSelector((state) => state.finance);

  useEffect(() => {
    dispatch(loadFinanceData());
  }, [dispatch]);

  const addTransaction = async (transaction) => {
    try {
      await dispatch(addTransactionAction(transaction)).unwrap();
      return true;
    } catch {
      return false;
    }
  };

  const deleteTransaction = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmed) return;

    try {
      await dispatch(deleteTransactionAction(id)).unwrap();
    } catch {
      // The rejected action updates the Redux error state.
    }
  };

  const previewUpload = async (file) => {
    try {
      await dispatch(previewTransactionImport(file)).unwrap();
      return true;
    } catch {
      return false;
    }
  };

  const confirmUpload = async () => {
    if (!importPreview?.transactions?.length) return false;
    try {
      await dispatch(
        confirmTransactionImport(importPreview.transactions),
      ).unwrap();
      return true;
    } catch {
      return false;
    }
  };

  return {
    summary,
    transactions,
    loading,
    saving,
    deletingId,
    error,
    importPreview,
    importLoading,
    importing,
    setError: (message) => {
      if (!message) dispatch(clearFinanceError());
    },
    loadData: () => dispatch(loadFinanceData()),
    addTransaction,
    deleteTransaction,
    previewUpload,
    confirmUpload,
    clearImportPreview: () => dispatch(clearImportPreview()),
  };
}
