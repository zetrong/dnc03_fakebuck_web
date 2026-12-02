import { Header } from "@/components/header/header";

// Pages of the signed-in app: everything under the Facebook-style header.
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}
