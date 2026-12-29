import { Navigate, type RouteObject } from 'react-router-dom';
import { LoginPage } from '@/features/auth/pages/LoginPage';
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
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { GuestRoute } from './guards/GuestRoute';
import { ProtectedRoute } from './guards/ProtectedRoute';

export const routes: RouteObject[] = [
  {
    path: '/login',
    element: <GuestRoute />,
    children: [{ index: true, element: <LoginPage /> }],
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
          { path: '/clients', element: <ClientsPage /> },
          { path: '/clients/new', element: <ClientCreatePage /> },
          { path: '/clients/:id', element: <ClientDetailPage /> },
          { path: '/pets', element: <PetsPage /> },
          { path: '/pets/new', element: <PetCreatePage /> },
          { path: '/pets/:id', element: <PetDetailPage /> },
          { path: '/clinics', element: <ClinicsPage /> },
          { path: '/clinics/new', element: <ClinicCreatePage /> },
          { path: '/clinics/:id', element: <ClinicDetailPage /> },
          { path: '/owners', element: <OwnersPage /> },
          { path: '/owners/new', element: <OwnerCreatePage /> },
          { path: '/owners/:id', element: <OwnerDetailPage /> },
          { path: '/appointments', element: <AppointmentsPage /> },
          { path: '/appointments/new', element: <AppointmentCreatePage /> },
          { path: '/appointments/:id', element: <AppointmentDetailPage /> },
          { path: '/medical-records', element: <MedicalRecordsPage /> },
          { path: '/medical-records/new', element: <MedicalRecordCreatePage /> },
          { path: '/medical-records/:id', element: <MedicalRecordDetailPage /> },
          { path: '/vaccinations', element: <VaccinationsPage /> },
          { path: '/vaccinations/new', element: <VaccinationCreatePage /> },
          { path: '/vaccinations/:id', element: <VaccinationDetailPage /> },
          { path: '/grooming', element: <GroomingPage /> },
          { path: '/grooming/new', element: <GroomingCreatePage /> },
          { path: '/grooming/:serviceId/pets/:petId', element: <GroomingDetailPage /> },
          { path: '/schedules', element: <SchedulesPage /> },
          { path: '/schedules/new', element: <ScheduleCreatePage /> },
          { path: '/schedules/:id', element: <ScheduleDetailPage /> },
          { path: '/slots', element: <SlotsPage /> },
          { path: '/slots/new', element: <SlotCreatePage /> },
          { path: '/slots/:id', element: <SlotDetailPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <div>Not Found - 404</div> },
];