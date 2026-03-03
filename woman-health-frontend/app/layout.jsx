import './globals.css';

export const metadata = {
  title: 'Women Health Monitoring Platform',
  description: 'Professional clinical dashboard for women health monitoring',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
