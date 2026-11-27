//========================================================================================================
//apps\mobile\src\features\company\finance\settings\expense-categories\screens\ExpenseCategoriesScreen.tsx
//========================================================================================================
import { useAuth } from '@/contexts/auth-context';
import { CategoryTypesManagerScreen } from '../../shared/screens/CategoryTypesManagerScreen';
import { useExpenseCategories } from '../hooks/useExpenseCategories';
import { EXPENSE_CATEGORY_SCREEN } from '../utils/expense-category.config';
export function ExpenseCategoriesScreen() { const { token } = useAuth(); const workspace = useExpenseCategories(token); return <CategoryTypesManagerScreen {...EXPENSE_CATEGORY_SCREEN} workspace={workspace} />; }
