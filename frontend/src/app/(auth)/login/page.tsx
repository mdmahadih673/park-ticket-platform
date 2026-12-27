import { AuthForm, type DemoAccount } from "@/components/auth/auth-form";

const demoAccountSettings = [
  { role: "CUSTOMER", label: "Customer", emailKey: "DEMO_CUSTOMER_EMAIL", passwordKey: "DEMO_CUSTOMER_PASSWORD" },
  { role: "PARK_STAFF", label: "Park Staff", emailKey: "DEMO_PARK_STAFF_EMAIL", passwordKey: "DEMO_PARK_STAFF_PASSWORD" },
  { role: "SHOP_OWNER", label: "Shop Owner", emailKey: "DEMO_SHOP_OWNER_EMAIL", passwordKey: "DEMO_SHOP_OWNER_PASSWORD" },
  { role: "ENTERTAINMENT_OPERATOR", label: "Entertainment Center Operator", emailKey: "DEMO_ENTERTAINMENT_OPERATOR_EMAIL", passwordKey: "DEMO_ENTERTAINMENT_OPERATOR_PASSWORD" },
  { role: "PRIMARY_PARK_MANAGER", label: "Primary Park Manager", emailKey: "DEMO_PRIMARY_PARK_MANAGER_EMAIL", passwordKey: "DEMO_PRIMARY_PARK_MANAGER_PASSWORD" },
  { role: "SUPER_ADMIN", label: "Super Admin", emailKey: "DEMO_SUPER_ADMIN_EMAIL", passwordKey: "DEMO_SUPER_ADMIN_PASSWORD" },
] as const;

export default function LoginPage() {
  const demoAccounts: DemoAccount[] = process.env.NODE_ENV === "development"
    ? demoAccountSettings.flatMap(({ role, label, emailKey, passwordKey }) => {
        const email = process.env[emailKey];
        const password = process.env[passwordKey];
        return email && password ? [{ role, label, email, password }] : [];
      })
    : [];

  return <AuthForm mode="login" demoAccounts={demoAccounts} />;
}
