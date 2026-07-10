import { settingsApi } from "../api/client";
import { parseExpenseDate } from "./expenses";

/**
 * Date used for budget limit buckets.
 * Dashboard uses createdAt (when logged) so receipt dates don't skip the current month.
 * Form validation uses transaction date (expense.date) by default.
 */
export const getExpenseBudgetDate = (expense, { useCreatedAt = false } = {}) => {
  if (useCreatedAt && expense.createdAt) {
    const created = new Date(expense.createdAt);
    if (!Number.isNaN(created.getTime())) return created;
  }
  return parseExpenseDate(expense.date);
};

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const isSameMonth = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

const isSameYear = (a, b) => a.getFullYear() === b.getFullYear();

export const getDailyExpenses = (expenses, date = new Date(), options = {}) => {
  return expenses
    .filter((expense) => {
      const expenseDate = getExpenseBudgetDate(expense, options);
      return expenseDate && isSameDay(expenseDate, date);
    })
    .reduce((sum, expense) => sum + (expense.amount || 0), 0);
};

export const getMonthlyExpenses = (expenses, date = new Date(), options = {}) => {
  return expenses
    .filter((expense) => {
      const expenseDate = getExpenseBudgetDate(expense, options);
      return expenseDate && isSameMonth(expenseDate, date);
    })
    .reduce((sum, expense) => sum + (expense.amount || 0), 0);
};

export const getYearlyExpenses = (expenses, date = new Date(), options = {}) => {
  return expenses
    .filter((expense) => {
      const expenseDate = getExpenseBudgetDate(expense, options);
      return expenseDate && isSameYear(expenseDate, date);
    })
    .reduce((sum, expense) => sum + (expense.amount || 0), 0);
};

export const getUserLimits = async () => {
  try {
    return await settingsApi.get();
  } catch {
    return { daily: null, monthly: null, yearly: null };
  }
};

export const checkLimitExceeded = (currentAmount, limit) => {
  if (!limit) return { exceeded: false, percentage: 0 };

  const exceeded = currentAmount > limit;
  const percentage = limit > 0 ? (currentAmount / limit) * 100 : 0;

  return { exceeded, percentage };
};
