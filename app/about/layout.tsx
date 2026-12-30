import { pageMetadata } from "@/lib/site";

// The page is a client component, which cannot export metadata
export const metadata = pageMetadata({
  title: "About",
  description:
    "What Arcade Vault is, why it is free, and how to get in touch with a question or an idea.",
  path: "/about",
  siteImage: true,
});

export default function AboutLayout({ children }: LayoutProps<"/about">) {
  return children;
}
