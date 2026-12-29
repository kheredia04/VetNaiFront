import { registerMessages } from '@/i18n';

registerMessages('en', {
  'appointments.title': 'Appointments',
  'appointments.description': 'Manage the appointments of your clinic.',
  'appointments.new': 'New appointment',
  'appointments.back': 'Back',

  'appointments.filter.all': 'All',
  'appointments.filter.upcoming': 'Upcoming',
  'appointments.filter.byDate': 'By date',
  'appointments.filter.dateAria': 'Filter by date',

  'appointments.pagination.page': 'Page {page} of {total}',
  'appointments.pagination.previous': 'Previous',
  'appointments.pagination.next': 'Next',

  'appointments.empty.byDateTitle': 'No appointments on this date',
  'appointments.empty.title': 'No appointments yet',
  'appointments.empty.byDateDescription': 'Try another date or schedule a new appointment.',
  'appointments.empty.description': 'Schedule the first appointment of the clinic.',

  'appointments.upcomingNote.title': 'Pashu reminds you',
  'appointments.upcomingNote.description':
    'These are the upcoming appointments of your clinic — confirm or complete them as they happen.',

  'appointments.table.pet': 'Pet',
  'appointments.table.owner': 'Owner',
  'appointments.table.specialty': 'Specialty',
  'appointments.table.date': 'Date',
  'appointments.table.status': 'Status',
  'appointments.table.actions': 'Actions',
  'appointments.table.viewAria': 'View appointment {id}',

  'appointments.status.scheduled': 'Scheduled',
  'appointments.status.waiting': 'Waiting',
  'appointments.status.completed': 'Completed',
  'appointments.status.cancelled': 'Cancelled',

  'appointments.form.owner': 'Owner',
  'appointments.form.ownerPlaceholder': 'Select an owner',
  'appointments.form.pet': 'Pet',
  'appointments.form.petOwnerFirst': 'Select an owner first',
  'appointments.form.petPlaceholder': 'Select a pet',
  'appointments.form.petFallback': 'Pet #{id}',
  'appointments.form.petsLoading': 'Loading pets…',
  'appointments.form.specialty': 'Specialty',
  'appointments.form.specialtyPlaceholder': 'Select a specialty',
  'appointments.form.specialtiesEmpty':
    'No specialties with appointments yet — the backend has no specialty catalog endpoint, so specialties appear here once they have at least one appointment.',
  'appointments.form.dateTime': 'Date and time',
  'appointments.form.notes': 'Notes (optional)',
  'appointments.form.notesPlaceholder': 'Reason for the visit, symptoms…',
  'appointments.form.saveChanges': 'Save changes',
  'appointments.form.createSubmit': 'Create appointment',

  'appointments.availability.title': 'Availability (next 30 days)',
  'appointments.availability.empty': 'No free slots for this specialty in the window.',
  'appointments.availability.free': '{count} free',

  'appointments.create.title': 'New appointment',
  'appointments.create.description': 'Schedule an appointment for a pet of your clinic.',

  'appointments.detail.pageTitle': 'Appointment {id}',
  'appointments.detail.pageTitleNoId': 'Appointment details',
  'appointments.detail.pageDescription': 'Visit information',
  'appointments.detail.title': 'Appointment #{id}',
  'appointments.detail.subtitle': 'Scheduled visit',
  'appointments.detail.pet': 'Pet',
  'appointments.detail.owner': 'Owner',
  'appointments.detail.specialty': 'Specialty',
  'appointments.detail.date': 'Date',
  'appointments.detail.status': 'Status',
  'appointments.detail.notes': 'Notes',
  'appointments.detail.created': 'Created',
  'appointments.detail.updated': 'Updated',
  'appointments.detail.invalidId': 'Invalid appointment id.',
  'appointments.detail.backToList': 'Back to appointments',
  'appointments.detail.notFoundTitle': 'Appointment not found',
  'appointments.detail.notFoundDescription': 'This appointment may have been removed.',
  'appointments.detail.editTitle': 'Edit appointment',
  'appointments.detail.editDescription':
    'Reschedule or update the visit. The date must be now or in the future.',

  'appointments.actions.cancel': 'Cancel appointment',
  'appointments.actions.cancelAria': 'Cancel this appointment',
  'appointments.actions.complete': 'Complete',
  'appointments.actions.delete': 'Delete',
  'appointments.actions.deleteAria': 'Delete this appointment',

  'appointments.dialog.keepIt': 'Keep it',
  'appointments.dialog.cancelDescription':
    'The reserved slot is released. This action frees capacity for other appointments.',
  'appointments.dialog.deleteTitle': 'Delete appointment',
  'appointments.dialog.deleteDescription':
    'This permanently removes the appointment from the clinic.',

  'appointments.toast.created': 'Appointment created',
  'appointments.toast.updated': 'Appointment updated',
  'appointments.toast.cancelled': 'Appointment cancelled',
  'appointments.toast.completed': 'Appointment completed',
  'appointments.toast.deleted': 'Appointment deleted',
});

registerMessages('es', {
  'appointments.title': 'Citas',
  'appointments.description': 'Gestiona las citas de tu clínica.',
  'appointments.new': 'Nueva cita',
  'appointments.back': 'Volver',

  'appointments.filter.all': 'Todas',
  'appointments.filter.upcoming': 'Próximas',
  'appointments.filter.byDate': 'Por fecha',
  'appointments.filter.dateAria': 'Filtrar por fecha',

  'appointments.pagination.page': 'Página {page} de {total}',
  'appointments.pagination.previous': 'Anterior',
  'appointments.pagination.next': 'Siguiente',

  'appointments.empty.byDateTitle': 'No hay citas en esta fecha',
  'appointments.empty.title': 'Aún no hay citas',
  'appointments.empty.byDateDescription': 'Prueba con otra fecha o programa una nueva cita.',
  'appointments.empty.description': 'Programa la primera cita de la clínica.',

  'appointments.upcomingNote.title': 'Pashu te recuerda',
  'appointments.upcomingNote.description':
    'Estas son las próximas citas de tu clínica — confírmalas o complétalas a medida que sucedan.',

  'appointments.table.pet': 'Mascota',
  'appointments.table.owner': 'Dueño',
  'appointments.table.specialty': 'Especialidad',
  'appointments.table.date': 'Fecha',
  'appointments.table.status': 'Estado',
  'appointments.table.actions': 'Acciones',
  'appointments.table.viewAria': 'Ver cita {id}',

  'appointments.status.scheduled': 'Programada',
  'appointments.status.waiting': 'En espera',
  'appointments.status.completed': 'Completada',
  'appointments.status.cancelled': 'Cancelada',

  'appointments.form.owner': 'Dueño',
  'appointments.form.ownerPlaceholder': 'Selecciona un dueño',
  'appointments.form.pet': 'Mascota',
  'appointments.form.petOwnerFirst': 'Selecciona un dueño primero',
  'appointments.form.petPlaceholder': 'Seleccionar mascota',
  'appointments.form.petFallback': 'Mascota #{id}',
  'appointments.form.petsLoading': 'Cargando mascotas…',
  'appointments.form.specialty': 'Especialidad',
  'appointments.form.specialtyPlaceholder': 'Selecciona una especialidad',
  'appointments.form.specialtiesEmpty':
    'Aún no hay especialidades con citas — el backend no tiene un endpoint de catálogo de especialidades, por lo que las especialidades aparecen aquí una vez que tienen al menos una cita.',
  'appointments.form.dateTime': 'Fecha y hora',
  'appointments.form.notes': 'Notas (opcional)',
  'appointments.form.notesPlaceholder': 'Motivo de la visita, síntomas…',
  'appointments.form.saveChanges': 'Guardar cambios',
  'appointments.form.createSubmit': 'Crear cita',

  'appointments.availability.title': 'Disponibilidad (próximos 30 días)',
  'appointments.availability.empty': 'No hay cupos libres para esta especialidad en el período.',
  'appointments.availability.free': '{count} libres',

  'appointments.create.title': 'Nueva cita',
  'appointments.create.description': 'Programa una cita para una mascota de tu clínica.',

  'appointments.detail.pageTitle': 'Cita {id}',
  'appointments.detail.pageTitleNoId': 'Detalles de la cita',
  'appointments.detail.pageDescription': 'Información de la visita',
  'appointments.detail.title': 'Cita #{id}',
  'appointments.detail.subtitle': 'Visita programada',
  'appointments.detail.pet': 'Mascota',
  'appointments.detail.owner': 'Dueño',
  'appointments.detail.specialty': 'Especialidad',
  'appointments.detail.date': 'Fecha',
  'appointments.detail.status': 'Estado',
  'appointments.detail.notes': 'Notas',
  'appointments.detail.created': 'Creada',
  'appointments.detail.updated': 'Actualizada',
  'appointments.detail.invalidId': 'Identificador de cita no válido.',
  'appointments.detail.backToList': 'Volver a las citas',
  'appointments.detail.notFoundTitle': 'Cita no encontrada',
  'appointments.detail.notFoundDescription': 'Es posible que esta cita haya sido eliminada.',
  'appointments.detail.editTitle': 'Editar cita',
  'appointments.detail.editDescription':
    'Reprograma o actualiza la visita. La fecha debe ser ahora o en el futuro.',

  'appointments.actions.cancel': 'Cancelar cita',
  'appointments.actions.cancelAria': 'Cancelar esta cita',
  'appointments.actions.complete': 'Completar',
  'appointments.actions.delete': 'Eliminar',
  'appointments.actions.deleteAria': 'Eliminar esta cita',

  'appointments.dialog.keepIt': 'Mantener',
  'appointments.dialog.cancelDescription':
    'El cupo reservado se libera. Esta acción deja espacio para otras citas.',
  'appointments.dialog.deleteTitle': 'Eliminar cita',
  'appointments.dialog.deleteDescription':
    'Esto elimina permanentemente la cita de la clínica.',

  'appointments.toast.created': 'Cita creada',
  'appointments.toast.updated': 'Cita actualizada',
  'appointments.toast.cancelled': 'Cita cancelada',
  'appointments.toast.completed': 'Cita completada',
  'appointments.toast.deleted': 'Cita eliminada',
});
