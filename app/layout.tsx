import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./studio.css";
import "./rustport.css";
import { brand } from "./config";
export const metadata = { title: brand.name, description: brand.description };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ "--lime": brand.accent } as React.CSSProperties}>
        {children}
      </body>
    </html>
  );
}
