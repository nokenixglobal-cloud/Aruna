import AdminGuard from "../../adminGuard";
import AdminFormDrawer from "../components/AdminFormDrawer";

export default function AddAdminRoute() {
  return <AdminGuard><AdminFormDrawer /></AdminGuard>;
}
