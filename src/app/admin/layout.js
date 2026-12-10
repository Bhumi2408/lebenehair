export const metadata = {
  title: { default: "Admin", template: "%s | Lebene Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return children;
}
