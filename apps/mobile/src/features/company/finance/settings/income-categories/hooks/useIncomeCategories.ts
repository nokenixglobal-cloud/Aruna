//================================================================================================
//apps\mobile\src\features\company\finance\settings\income-categories\hooks\useIncomeCategories.ts
//================================================================================================
import { useCategoryTypesResource } from '../../shared/hooks/useCategoryTypesResource';
import { createIncomeCategory, createIncomeType, listIncomeCategories, performIncomeCategoryAction, updateIncomeCategory, updateIncomeType } from '../services/income-category.service';
const adapter = { list: listIncomeCategories, createCategory: createIncomeCategory, updateCategory: updateIncomeCategory, createType: createIncomeType, updateType: updateIncomeType, action: performIncomeCategoryAction };
export function useIncomeCategories(token?: string | null) { return useCategoryTypesResource(token, adapter); }
