import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import ToastViewport from '@/components/ui/ToastViewport';

export const metadata = {
  title: 'CRM — Customer Relationship Management',
  description: 'A premium SaaS CRM to manage customers, leads, deals and your whole sales pipeline.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* AuthProvider + ToastProvider wrap the whole app so any page or
            component can read the current user or push a notification. */}
        <ToastProvider>
          <AuthProvider>
            {children}
            <ToastViewport />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
