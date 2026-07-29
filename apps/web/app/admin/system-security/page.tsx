//=====================================================
// D:\aruna\apps\web\app\admin\system-security\page.tsx
//=====================================================

"use client";

import AdminGuard from "../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import {
  Settings,
	MenuSquare,
	KeyRound,
	ShieldCheck,
	Users
} from "lucide-react";
import Link from "next/link";

export default function SystemSecurityPage() {
	const settingsMenu = [
		{
			title: "Menus",
			description:
				"Kelola daftar menu sistem yang tersedia dan hubungkan dengan permission akses.",
			href: "/admin/system-security/menus",
			icon: <MenuSquare className="w-8 h-8" />,
			color: "text-indigo-500",
		},
		{
			title: "Permissions",
			description:
				"Atur daftar permission (feature & action) yang digunakan untuk kontrol akses sistem.",
			href: "/admin/system-security/permissions",
			icon: <KeyRound className="w-8 h-8" />,
			color: "text-emerald-500",
		},
		{
			title: "Role Permissions",
			description:
				"Mapping permission ke setiap role untuk menentukan hak akses pengguna.",
			href: "/admin/system-security/role-permissions",
			icon: <ShieldCheck className="w-8 h-8" />,
			color: "text-amber-500",
		},
		{
			title: "Roles",
			description:
				"Kelola master role sistem untuk pengaturan struktur dan tingkat akses pengguna.",
			href: "/admin/system-security/roles",
			icon: <Users className="w-8 h-8" />,
			color: "text-rose-500",
		},
	];

  return (
    <AdminGuard>
      <div className="space-y-8">
        <PageHeader
          title="Sistem Security"
          subtitle="Sesuaikan aturan & konfigurasi inti dashboard Aruna"
          icon={<KeyRound className="w-10 h-10 text-teal-400" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6">
          {settingsMenu.map((item) => (
            <Link key={item.title} href={item.href}>
              <InteractiveCard className="h-full p-6 cursor-pointer transition-all hover:scale-[1.015] hover:border-teal-400/40 dark:hover:border-teal-300/40">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-teal-500/10 dark:bg-teal-400/10 text-teal-500 dark:text-teal-300">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </InteractiveCard>
            </Link>
          ))}
        </div>
      </div>
    </AdminGuard>
  );
}
