//======================================================================================================
//apps\mobile\src\features\company\finance\settings\income-categories\screens\IncomeCategoriesScreen.tsx
//======================================================================================================
import { useAuth } from '@/contexts/auth-context';
import { CategoryTypesManagerScreen } from '../../shared/screens/CategoryTypesManagerScreen';
import { useIncomeCategories } from '../hooks/useIncomeCategories';
import { INCOME_CATEGORY_SCREEN } from '../utils/income-category.config';
export function IncomeCategoriesScreen() { const { token } = useAuth(); const workspace = useIncomeCategories(token); return <CategoryTypesManagerScreen {...INCOME_CATEGORY_SCREEN} workspace={workspace} />; }
