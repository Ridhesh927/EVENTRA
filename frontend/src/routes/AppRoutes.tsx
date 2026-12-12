import { Route, Routes } from 'react-router-dom';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { SettingsPage } from '../features/auth/SettingsPage';
import { HomePage } from '../features/events/HomePage';
import { MainLayout } from '../layouts/MainLayout';
import { ProtectedRoute } from './ProtectedRoute';

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="text-sm text-[var(--text-secondary)] sm:text-base">{description}</p>
    </section>
  );
}

export function AppRoutes() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/events"
          element={
            <PlaceholderPage
              title="Events"
              description="Browse and search upcoming events."
            />
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <PlaceholderPage
                title="My Bookings"
                description="View and manage your ticket bookings."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/events"
          element={
            <ProtectedRoute>
              <PlaceholderPage title="Manage Events" description="Admin event management." />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={<PlaceholderPage title="Page Not Found" description="The requested page does not exist." />}
        />
      </Routes>
    </MainLayout>
  );
}
