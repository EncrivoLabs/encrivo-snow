import { Snowfall } from "@encrivolabs/snow/react";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Snowfall season={{ from: [12, 1], until: [1, 7] }} />
      </body>
    </html>
  );
}
