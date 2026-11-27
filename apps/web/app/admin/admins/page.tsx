import AdminGuard from "../adminGuard";
import AdminsPage from "./components/AdminsPage";

export default function AdminsRoute() {
  return <AdminGuard><AdminsPage /></AdminGuard>;
}
