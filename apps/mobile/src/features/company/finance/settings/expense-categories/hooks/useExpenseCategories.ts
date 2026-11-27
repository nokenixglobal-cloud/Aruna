//==================================================================================================
//apps\mobile\src\features\company\finance\settings\expense-categories\hooks\useExpenseCategories.ts
//==================================================================================================
import { useCategoryTypesResource } from '../../shared/hooks/useCategoryTypesResource';
import { createExpenseCategory, createExpenseType, getExpenseCategoryDefaultStatus, listExpenseCategories, performExpenseCategoryAction, updateExpenseCategory, updateExpenseType, useDefaultExpenseCategories } from '../services/expense-category.service';
const adapter = { list: listExpenseCategories, createCategory: createExpenseCategory, updateCategory: updateExpenseCategory, createType: createExpenseType, updateType: updateExpenseType, action: performExpenseCategoryAction, getDefaultStatus: getExpenseCategoryDefaultStatus, useDefaults: useDefaultExpenseCategories };
export function useExpenseCategories(token?: string | null) { return useCategoryTypesResource(token, adapter); }
