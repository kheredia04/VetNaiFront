import { registerMessages } from '@/i18n';

registerMessages('en', {
  'slots.title': 'Slots',
  'slots.description': 'Daily appointment capacity per specialty.',
  'slots.new': 'New slot',
  'slots.back': 'Back',

  'slots.filter.bySpecialty': 'Filter by specialty',
  'slots.filter.allSpecialties': 'All specialties',
  'slots.filter.byDate': 'Filter by date',
  'slots.filter.clearDate': 'Clear date',
  'slots.filter.dateFrom': 'From date',
  'slots.filter.dateTo': 'To date',
  'slots.filter.specialtyChip': 'Specialty: {value}',
  'slots.filter.dateFromChip': 'From: {value}',
  'slots.filter.dateToChip': 'To: {value}',

  'slots.empty.title': 'No slots',
  'slots.empty.description': 'Create a daily capacity slot for a specialty.',

  'slots.status.available': 'Available',
  'slots.status.full': 'Full',

  'slots.field.specialty': 'Specialty',
  'slots.field.date': 'Date',
  'slots.field.max': 'Max',
  'slots.field.maxAppointments': 'Max appointments',
  'slots.field.booked': 'Booked',
  'slots.field.available': 'Available',
  'slots.field.status': 'Status',
  'slots.field.created': 'Created',
  'slots.specialtyFallback': 'Specialty #{id}',

  'slots.table.actions': 'Actions',
  'slots.table.viewAria': 'View slot {id}',
  'slots.table.deleteAria': 'Delete slot {id}',
  'slots.table.deleteDescription':
    'This will permanently remove the capacity slot of {date}. Slots with bookings cannot be deleted.',

  'slots.form.specialtyPlaceholder': 'Select a specialty',
  'slots.form.specialtyEmptyDescription':
    'No specialties with appointments yet — the backend has no specialty catalog endpoint, so specialties appear here once they have at least one appointment.',
  'slots.form.maxPlaceholder': 'e.g. 8',
  'slots.form.maxDescription': 'Daily capacity. Cannot be lower than the booked count.',
  'slots.form.save': 'Save changes',
  'slots.form.create': 'Create slot',

  'slots.delete.button': 'Delete slot',
  'slots.delete.title': 'Delete slot',
  'slots.delete.description':
    'This will permanently remove this capacity slot. Slots that already have bookings cannot be deleted.',
  'slots.delete.cancel': 'Cancel',
  'slots.delete.confirm': 'Delete',

  'slots.detail.title': 'Slot details',
  'slots.detail.description': 'Daily appointment capacity',
  'slots.detail.slotId': 'Slot #{id}',
  'slots.detail.invalidId': 'Invalid slot id.',
  'slots.detail.backToSlots': 'Back to slots',
  'slots.detail.notFoundTitle': 'Slot not found',
  'slots.detail.notFoundDescription': 'This slot may have been removed.',
  'slots.detail.editTitle': 'Edit slot',
  'slots.detail.editDescription': 'Update the specialty, date or capacity.',

  'slots.create.title': 'New slot',
  'slots.create.description': 'Create a daily capacity slot for a specialty.',

  'slots.toast.invalid': 'Invalid slot data',
  'slots.toast.created': 'Slot created',
  'slots.toast.updated': 'Slot updated',
  'slots.toast.deleted': 'Slot deleted',
});

registerMessages('es', {
  'slots.title': 'Cupos',
  'slots.description': 'Capacidad diaria de citas por especialidad.',
  'slots.new': 'Nuevo cupo',
  'slots.back': 'Volver',

  'slots.filter.bySpecialty': 'Filtrar por especialidad',
  'slots.filter.allSpecialties': 'Todas las especialidades',
  'slots.filter.byDate': 'Filtrar por fecha',
  'slots.filter.clearDate': 'Limpiar fecha',
  'slots.filter.dateFrom': 'Desde',
  'slots.filter.dateTo': 'Hasta',
  'slots.filter.specialtyChip': 'Especialidad: {value}',
  'slots.filter.dateFromChip': 'Desde: {value}',
  'slots.filter.dateToChip': 'Hasta: {value}',

  'slots.empty.title': 'No hay cupos',
  'slots.empty.description': 'Crea un cupo de capacidad diaria para una especialidad.',

  'slots.status.available': 'Disponible',
  'slots.status.full': 'Completo',

  'slots.field.specialty': 'Especialidad',
  'slots.field.date': 'Fecha',
  'slots.field.max': 'Máx.',
  'slots.field.maxAppointments': 'Máximo de citas',
  'slots.field.booked': 'Reservadas',
  'slots.field.available': 'Disponibles',
  'slots.field.status': 'Estado',
  'slots.field.created': 'Creado',
  'slots.specialtyFallback': 'Especialidad #{id}',

  'slots.table.actions': 'Acciones',
  'slots.table.viewAria': 'Ver cupo {id}',
  'slots.table.deleteAria': 'Eliminar cupo {id}',
  'slots.table.deleteDescription':
    'Esto eliminará permanentemente el cupo de capacidad del {date}. Los cupos con reservas no se pueden eliminar.',

  'slots.form.specialtyPlaceholder': 'Seleccionar especialidad',
  'slots.form.specialtyEmptyDescription':
    'Aún no hay especialidades con citas — el backend no tiene un endpoint de catálogo de especialidades, por lo que las especialidades aparecen aquí cuando tienen al menos una cita.',
  'slots.form.maxPlaceholder': 'Ej. 8',
  'slots.form.maxDescription':
    'Capacidad diaria. No puede ser menor que la cantidad de citas reservadas.',
  'slots.form.save': 'Guardar cambios',
  'slots.form.create': 'Crear cupo',

  'slots.delete.button': 'Eliminar cupo',
  'slots.delete.title': 'Eliminar cupo',
  'slots.delete.description':
    'Esto eliminará permanentemente este cupo de capacidad. Los cupos que ya tienen reservas no se pueden eliminar.',
  'slots.delete.cancel': 'Cancelar',
  'slots.delete.confirm': 'Eliminar',

  'slots.detail.title': 'Detalles del cupo',
  'slots.detail.description': 'Capacidad diaria de citas',
  'slots.detail.slotId': 'Cupo #{id}',
  'slots.detail.invalidId': 'Id de cupo inválido.',
  'slots.detail.backToSlots': 'Volver a cupos',
  'slots.detail.notFoundTitle': 'Cupo no encontrado',
  'slots.detail.notFoundDescription': 'Es posible que este cupo haya sido eliminado.',
  'slots.detail.editTitle': 'Editar cupo',
  'slots.detail.editDescription': 'Actualiza la especialidad, la fecha o la capacidad.',

  'slots.create.title': 'Nuevo cupo',
  'slots.create.description': 'Crea un cupo de capacidad diaria para una especialidad.',

  'slots.toast.invalid': 'Datos de cupo inválidos',
  'slots.toast.created': 'Cupo creado',
  'slots.toast.updated': 'Cupo actualizado',
  'slots.toast.deleted': 'Cupo eliminado',
});
