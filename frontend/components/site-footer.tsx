const websiteName = process.env.NEXT_PUBLIC_WEBSITE_NAME ?? "Investment";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        © {new Date().getFullYear()} {websiteName}. All rights reserved.
      </p>
    </footer>
  );
}
