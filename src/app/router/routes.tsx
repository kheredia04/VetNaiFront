import type { ReactNode } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterClinicPage } from '@/features/auth/pages/RegisterClinicPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { ClientCreatePage } from '@/features/clients/pages/ClientCreatePage';
import { ClientDetailPage } from '@/features/clients/pages/ClientDetailPage';
import { ClientsPage } from '@/features/clients/pages/ClientsPage';
import { PetCreatePage } from '@/features/pets/pages/PetCreatePage';
import { PetDetailPage } from '@/features/pets/pages/PetDetailPage';
import { PetsPage } from '@/features/pets/pages/PetsPage';
import { ClinicCreatePage } from '@/features/clinics/pages/ClinicCreatePage';
import { ClinicDetailPage } from '@/features/clinics/pages/ClinicDetailPage';
import { ClinicsPage } from '@/features/clinics/pages/ClinicsPage';
import { OwnerCreatePage } from '@/features/owners/pages/OwnerCreatePage';
import { OwnerDetailPage } from '@/features/owners/pages/OwnerDetailPage';
import { OwnersPage } from '@/features/owners/pages/OwnersPage';
import { AppointmentCreatePage } from '@/features/appointments/pages/AppointmentCreatePage';
import { AppointmentDetailPage } from '@/features/appointments/pages/AppointmentDetailPage';
import { AppointmentsPage } from '@/features/appointments/pages/AppointmentsPage';
import { MedicalRecordCreatePage } from '@/features/medical-records/pages/MedicalRecordCreatePage';
import { MedicalRecordDetailPage } from '@/features/medical-records/pages/MedicalRecordDetailPage';
import { MedicalRecordsPage } from '@/features/medical-records/pages/MedicalRecordsPage';
import { VaccinationCreatePage } from '@/features/vaccinations/pages/VaccinationCreatePage';
import { VaccinationDetailPage } from '@/features/vaccinations/pages/VaccinationDetailPage';
import { VaccinationsPage } from '@/features/vaccinations/pages/VaccinationsPage';
import { GroomingCreatePage } from '@/features/grooming/pages/GroomingCreatePage';
import { GroomingDetailPage } from '@/features/grooming/pages/GroomingDetailPage';
import { GroomingPage } from '@/features/grooming/pages/GroomingPage';
import { ScheduleCreatePage } from '@/features/schedules/pages/ScheduleCreatePage';
import { ScheduleDetailPage } from '@/features/schedules/pages/ScheduleDetailPage';
import { SchedulesPage } from '@/features/schedules/pages/SchedulesPage';
import { SlotCreatePage } from '@/features/slots/pages/SlotCreatePage';
import { SlotDetailPage } from '@/features/slots/pages/SlotDetailPage';
import { SlotsPage } from '@/features/slots/pages/SlotsPage';
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage';
import { AccessPage } from '@/features/access/pages/AccessPage';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { GuestRoute } from './guards/GuestRoute';
import { PermissionRoute } from './guards/PermissionRoute';
import { ProtectedRoute } from './guards/ProtectedRoute';
import { RoleRoute } from './guards/RoleRoute';

/** Wraps an element with the menu-permission guard of its module. */
const guard = (permission: string, element: ReactNode) => (
  <PermissionRoute permission={permission}>{element}</PermissionRoute>
);

export const routes: RouteObject[] = [
  {
    path: '/login',
    element: <GuestRoute />,
    children: [{ index: true, element: <LoginPage /> }],
  },
  {
    path: '/registro',
    element: <GuestRoute />,
    children: [{ index: true, element: <RegisterClinicPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          {
            path: '/',
            index: true,
            element: <Navigate to="/dashboard" replace />,
          },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/clients', element: guard('menu.clients', <ClientsPage />) },
          { path: '/clients/new', element: guard('menu.clients', <ClientCreatePage />) },
          { path: '/clients/:id', element: guard('menu.clients', <ClientDetailPage />) },
          { path: '/pets', element: guard('menu.pets', <PetsPage />) },
          { path: '/pets/new', element: guard('menu.pets', <PetCreatePage />) },
          { path: '/pets/:id', element: guard('menu.pets', <PetDetailPage />) },
          { path: '/clinics', element: guard('menu.clinics', <ClinicsPage />) },
          { path: '/clinics/new', element: guard('menu.clinics', <ClinicCreatePage />) },
          { path: '/clinics/:id', element: guard('menu.clinics', <ClinicDetailPage />) },
          { path: '/owners', element: guard('menu.owners', <OwnersPage />) },
          { path: '/owners/new', element: guard('menu.owners', <OwnerCreatePage />) },
          { path: '/owners/:id', element: guard('menu.owners', <OwnerDetailPage />) },
          {
            path: '/appointments',
            element: guard('menu.appointments', <AppointmentsPage />),
          },
          {
            path: '/appointments/new',
            element: guard('menu.appointments', <AppointmentCreatePage />),
          },
          {
            path: '/appointments/:id',
            element: guard('menu.appointments', <AppointmentDetailPage />),
          },
          {
            path: '/medical-records',
            element: guard('menu.medical-records', <MedicalRecordsPage />),
          },
          {
            path: '/medical-records/new',
            element: guard('menu.medical-records', <MedicalRecordCreatePage />),
          },
          {
            path: '/medical-records/:id',
            element: guard('menu.medical-records', <MedicalRecordDetailPage />),
          },
          {
            path: '/vaccinations',
            element: guard('menu.vaccinations', <VaccinationsPage />),
          },
          {
            path: '/vaccinations/new',
            element: guard('menu.vaccinations', <VaccinationCreatePage />),
          },
          {
            path: '/vaccinations/:id',
            element: guard('menu.vaccinations', <VaccinationDetailPage />),
          },
          { path: '/grooming', element: guard('menu.grooming', <GroomingPage />) },
          {
            path: '/grooming/new',
            element: guard('menu.grooming', <GroomingCreatePage />),
          },
          {
            path: '/grooming/:serviceId/pets/:petId',
            element: guard('menu.grooming', <GroomingDetailPage />),
          },
          { path: '/schedules', element: guard('menu.schedules', <SchedulesPage />) },
          {
            path: '/schedules/new',
            element: guard('menu.schedules', <ScheduleCreatePage />),
          },
          {
            path: '/schedules/:id',
            element: guard('menu.schedules', <ScheduleDetailPage />),
          },
          { path: '/slots', element: guard('menu.slots', <SlotsPage />) },
          { path: '/slots/new', element: guard('menu.slots', <SlotCreatePage />) },
          { path: '/slots/:id', element: guard('menu.slots', <SlotDetailPage />) },
          {
            path: '/notifications',
            element: guard('menu.notifications', <NotificationsPage />),
          },
          {
            path: '/access',
            element: (
              <RoleRoute roles={['super_admin', 'owner']}>
                <AccessPage />
              </RoleRoute>
            ),
          },
        ],
      },
    ],
  },
  { path: '*', element: <div>Not Found - 404</div> },
];
