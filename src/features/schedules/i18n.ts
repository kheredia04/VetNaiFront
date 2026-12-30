import { registerMessages } from '@/i18n';

registerMessages('en', {
  'schedules.title': 'Schedules',
  'schedules.description': 'Weekly availability windows per specialty.',
  'schedules.new': 'New schedule',
  'schedules.back': 'Back',

  'schedules.filter.bySpecialty': 'Filter by specialty',
  'schedules.filter.allSpecialties': 'All specialties',
  'schedules.filter.allStatuses': 'All statuses',
  'schedules.filter.allWeekdays': 'All weekdays',
  'schedules.filter.specialtyChip': 'Specialty: {value}',
  'schedules.filter.weekdayChip': 'Weekday: {value}',
  'schedules.filter.statusChip': 'Status: {value}',

  'schedules.empty.title': 'No schedules yet',
  'schedules.empty.description': 'Create the first weekly availability window for a specialty.',

  'schedules.weekday.0': 'Sunday',
  'schedules.weekday.1': 'Monday',
  'schedules.weekday.2': 'Tuesday',
  'schedules.weekday.3': 'Wednesday',
  'schedules.weekday.4': 'Thursday',
  'schedules.weekday.5': 'Friday',
  'schedules.weekday.6': 'Saturday',
  'schedules.weekday.fallback': 'Day {day}',

  'schedules.status.enabled': 'Enabled',
  'schedules.status.disabled': 'Disabled',

  'schedules.field.specialty': 'Specialty',
  'schedules.field.weekday': 'Weekday',
  'schedules.field.start': 'Start',
  'schedules.field.end': 'End',
  'schedules.field.startTime': 'Start time',
  'schedules.field.endTime': 'End time',
  'schedules.field.status': 'Status',
  'schedules.field.created': 'Created',
  'schedules.specialtyFallback': 'Specialty #{id}',

  'schedules.table.actions': 'Actions',
  'schedules.table.viewAria': 'View schedule {id}',
  'schedules.table.deleteAria': 'Delete schedule {id}',

  'schedules.form.specialtyPlaceholder': 'Select a specialty',
  'schedules.form.specialtyEmptyDescription':
    'No specialties with appointments yet — the backend has no specialty catalog endpoint, so specialties appear here once they have at least one appointment.',
  'schedules.form.weekdayPlaceholder': 'Select a weekday',
  'schedules.form.statusPlaceholder': 'Status',
  'schedules.form.save': 'Save changes',
  'schedules.form.create': 'Create schedule',

  'schedules.delete.button': 'Delete schedule',
  'schedules.delete.title': 'Delete schedule',
  'schedules.delete.description':
    'This will permanently remove this weekly schedule window. Existing appointments are not affected.',
  'schedules.delete.cancel': 'Cancel',
  'schedules.delete.confirm': 'Delete',

  'schedules.detail.title': 'Schedule details',
  'schedules.detail.description': 'Weekly availability window',
  'schedules.detail.scheduleId': 'Schedule #{id}',
  'schedules.detail.invalidId': 'Invalid schedule id.',
  'schedules.detail.backToSchedules': 'Back to schedules',
  'schedules.detail.notFoundTitle': 'Schedule not found',
  'schedules.detail.notFoundDescription': 'This schedule may have been removed.',
  'schedules.detail.editTitle': 'Edit schedule',
  'schedules.detail.editDescription': 'Update the specialty, weekday, hours or status.',

  'schedules.create.title': 'New schedule',
  'schedules.create.description': 'Create a weekly availability window for a specialty.',

  'schedules.toast.invalid': 'Invalid schedule data',
  'schedules.toast.created': 'Schedule created',
  'schedules.toast.updated': 'Schedule updated',
  'schedules.toast.deleted': 'Schedule deleted',
});

registerMessages('es', {
  'schedules.title': 'Horarios',
  'schedules.description': 'Ventanas de disponibilidad semanal por especialidad.',
  'schedules.new': 'Nuevo horario',
  'schedules.back': 'Volver',

  'schedules.filter.bySpecialty': 'Filtrar por especialidad',
  'schedules.filter.allSpecialties': 'Todas las especialidades',
  'schedules.filter.allStatuses': 'Todos los estados',
  'schedules.filter.allWeekdays': 'Todos los días',
  'schedules.filter.specialtyChip': 'Especialidad: {value}',
  'schedules.filter.weekdayChip': 'Día: {value}',
  'schedules.filter.statusChip': 'Estado: {value}',

  'schedules.empty.title': 'Aún no hay horarios',
  'schedules.empty.description':
    'Crea la primera ventana de disponibilidad semanal para una especialidad.',

  'schedules.weekday.0': 'Domingo',
  'schedules.weekday.1': 'Lunes',
  'schedules.weekday.2': 'Martes',
  'schedules.weekday.3': 'Miércoles',
  'schedules.weekday.4': 'Jueves',
  'schedules.weekday.5': 'Viernes',
  'schedules.weekday.6': 'Sábado',
  'schedules.weekday.fallback': 'Día {day}',

  'schedules.status.enabled': 'Habilitado',
  'schedules.status.disabled': 'Deshabilitado',

  'schedules.field.specialty': 'Especialidad',
  'schedules.field.weekday': 'Día de la semana',
  'schedules.field.start': 'Inicio',
  'schedules.field.end': 'Fin',
  'schedules.field.startTime': 'Hora de inicio',
  'schedules.field.endTime': 'Hora de fin',
  'schedules.field.status': 'Estado',
  'schedules.field.created': 'Creado',
  'schedules.specialtyFallback': 'Especialidad #{id}',

  'schedules.table.actions': 'Acciones',
  'schedules.table.viewAria': 'Ver horario {id}',
  'schedules.table.deleteAria': 'Eliminar horario {id}',

  'schedules.form.specialtyPlaceholder': 'Seleccionar especialidad',
  'schedules.form.specialtyEmptyDescription':
    'Aún no hay especialidades con citas — el backend no tiene un endpoint de catálogo de especialidades, por lo que las especialidades aparecen aquí cuando tienen al menos una cita.',
  'schedules.form.weekdayPlaceholder': 'Seleccionar día de la semana',
  'schedules.form.statusPlaceholder': 'Estado',
  'schedules.form.save': 'Guardar cambios',
  'schedules.form.create': 'Crear horario',

  'schedules.delete.button': 'Eliminar horario',
  'schedules.delete.title': 'Eliminar horario',
  'schedules.delete.description':
    'Esto eliminará permanentemente esta ventana de horario semanal. Las citas existentes no se verán afectadas.',
  'schedules.delete.cancel': 'Cancelar',
  'schedules.delete.confirm': 'Eliminar',

  'schedules.detail.title': 'Detalles del horario',
  'schedules.detail.description': 'Ventana de disponibilidad semanal',
  'schedules.detail.scheduleId': 'Horario #{id}',
  'schedules.detail.invalidId': 'Id de horario inválido.',
  'schedules.detail.backToSchedules': 'Volver a horarios',
  'schedules.detail.notFoundTitle': 'Horario no encontrado',
  'schedules.detail.notFoundDescription': 'Es posible que este horario haya sido eliminado.',
  'schedules.detail.editTitle': 'Editar horario',
  'schedules.detail.editDescription':
    'Actualiza la especialidad, el día de la semana, las horas o el estado.',

  'schedules.create.title': 'Nuevo horario',
  'schedules.create.description':
    'Crea una ventana de disponibilidad semanal para una especialidad.',

  'schedules.toast.invalid': 'Datos de horario inválidos',
  'schedules.toast.created': 'Horario creado',
  'schedules.toast.updated': 'Horario actualizado',
  'schedules.toast.deleted': 'Horario eliminado',
});
