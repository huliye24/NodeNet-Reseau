import type { Metadata } from 'next';
import './styles/globals.css';
import ClientLayout from './ClientLayout';

export const metadata: Metadata = {
  title: 'Shore - AI Startup Collaboration OS',
  description: '一个由人 + AI Agent + 任务节点组成的创业协作操作系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
