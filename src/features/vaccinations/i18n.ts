import { registerMessages } from '@/i18n';

registerMessages('en', {
  'vaccinations.page.title': 'Vaccinations',
  'vaccinations.page.description': 'Vaccination history of your patients.',
  'vaccinations.newVaccination': 'New vaccination',
  'vaccinations.selectPet.title': 'Select a pet',
  'vaccinations.selectPet.description': 'Pick a pet to browse its vaccination history.',
  'vaccinations.empty.title': 'No vaccinations for this pet',
  'vaccinations.empty.description': 'Register the first vaccination of this patient.',
  'vaccinations.pagination.page': 'Page {page} of {lastPage}',
  'vaccinations.pagination.previous': 'Previous',
  'vaccinations.pagination.next': 'Next',

  'vaccinations.detail.title': 'Vaccination details',
  'vaccinations.detail.description': 'Vaccination record',
  'vaccinations.detail.back': 'Back',
  'vaccinations.detail.backToList': 'Back to vaccinations',
  'vaccinations.detail.invalidId': 'Invalid vaccination id.',
  'vaccinations.detail.notFound.title': 'Vaccination not found',
  'vaccinations.detail.notFound.description': 'This vaccination may have been removed.',
  'vaccinations.detail.info.description': 'Vaccination record #{id}',
  'vaccinations.detail.edit.title': 'Edit vaccination',
  'vaccinations.detail.edit.description': 'Update the vaccine, date or next due date.',
  'vaccinations.detail.delete.button': 'Delete vaccination',
  'vaccinations.detail.delete.title': 'Delete vaccination',
  'vaccinations.detail.delete.description':
    "This will remove this vaccination record from the pet's clinical history. This action cannot be undone.",

  'vaccinations.field.petId': 'Pet id',
  'vaccinations.field.clinicId': 'Clinic id',
  'vaccinations.field.dateAdministered': 'Date administered',
  'vaccinations.field.nextDueDate': 'Next due date',
  'vaccinations.field.created': 'Created',

  'vaccinations.table.dateAdministered': 'Date administered',
  'vaccinations.table.vaccine': 'Vaccine',
  'vaccinations.table.nextDueDate': 'Next due date',
  'vaccinations.table.actions': 'Actions',
  'vaccinations.table.deleteAria': 'Delete vaccination {id}',
  'vaccinations.table.viewAria': 'View vaccination {id}',
  'vaccinations.table.delete.title': 'Delete vaccination',
  'vaccinations.table.delete.description':
    "This will remove the vaccination record #{id} from the pet's clinical history. This action cannot be undone.",

  'vaccinations.form.vaccineName.label': 'Vaccine name',
  'vaccinations.form.vaccineName.placeholder': 'e.g. Rabies',
  'vaccinations.form.maxLength': 'Max 255 characters.',
  'vaccinations.form.dateAdministered.label': 'Date administered',
  'vaccinations.form.nextDueDate.label': 'Next due date (optional)',
  'vaccinations.form.save': 'Save changes',
  'vaccinations.form.create': 'Create vaccination',

  'vaccinations.create.title': 'New vaccination',
  'vaccinations.create.description': 'Register a vaccination for a pet.',

  'vaccinations.common.back': 'Back',
  'vaccinations.common.cancel': 'Cancel',
  'vaccinations.common.delete': 'Delete',

  'vaccinations.toast.created': 'Vaccination created',
  'vaccinations.toast.updated': 'Vaccination updated',
  'vaccinations.toast.deleted': 'Vaccination deleted',
  'vaccinations.toast.selectPet': 'Select a pet first',
  'vaccinations.toast.noClinic': 'No active clinic in the session. Log in again.',
  'vaccinations.toast.invalid': 'Invalid vaccination data',
});

registerMessages('es', {
  'vaccinations.page.title': 'Vacunas',
  'vaccinations.page.description': 'Historial de vacunas de tus pacientes.',
  'vaccinations.newVaccination': 'Nueva vacunación',
  'vaccinations.selectPet.title': 'Selecciona una mascota',
  'vaccinations.selectPet.description': 'Elige una mascota para ver su historial de vacunas.',
  'vaccinations.empty.title': 'No hay vacunas para esta mascota',
  'vaccinations.empty.description': 'Registra la primera vacunación de este paciente.',
  'vaccinations.pagination.page': 'Página {page} de {lastPage}',
  'vaccinations.pagination.previous': 'Anterior',
  'vaccinations.pagination.next': 'Siguiente',

  'vaccinations.detail.title': 'Detalles de la vacunación',
  'vaccinations.detail.description': 'Registro de vacunación',
  'vaccinations.detail.back': 'Volver',
  'vaccinations.detail.backToList': 'Volver a vacunas',
  'vaccinations.detail.invalidId': 'Id de vacunación no válido.',
  'vaccinations.detail.notFound.title': 'Vacunación no encontrada',
  'vaccinations.detail.notFound.description':
    'Es posible que esta vacunación haya sido eliminada.',
  'vaccinations.detail.info.description': 'Registro de vacunación #{id}',
  'vaccinations.detail.edit.title': 'Editar vacunación',
  'vaccinations.detail.edit.description':
    'Actualiza la vacuna, la fecha o la próxima fecha de aplicación.',
  'vaccinations.detail.delete.button': 'Eliminar vacunación',
  'vaccinations.detail.delete.title': 'Eliminar vacunación',
  'vaccinations.detail.delete.description':
    'Esto eliminará este registro de vacunación del historial clínico de la mascota. Esta acción no se puede deshacer.',

  'vaccinations.field.petId': 'Id de mascota',
  'vaccinations.field.clinicId': 'Id de clínica',
  'vaccinations.field.dateAdministered': 'Fecha de aplicación',
  'vaccinations.field.nextDueDate': 'Próxima fecha de aplicación',
  'vaccinations.field.created': 'Creado',

  'vaccinations.table.dateAdministered': 'Fecha de aplicación',
  'vaccinations.table.vaccine': 'Vacuna',
  'vaccinations.table.nextDueDate': 'Próxima fecha de aplicación',
  'vaccinations.table.actions': 'Acciones',
  'vaccinations.table.deleteAria': 'Eliminar vacunación {id}',
  'vaccinations.table.viewAria': 'Ver vacunación {id}',
  'vaccinations.table.delete.title': 'Eliminar vacunación',
  'vaccinations.table.delete.description':
    'Esto eliminará el registro de vacunación #{id} del historial clínico de la mascota. Esta acción no se puede deshacer.',

  'vaccinations.form.vaccineName.label': 'Nombre de la vacuna',
  'vaccinations.form.vaccineName.placeholder': 'p. ej., Rabia',
  'vaccinations.form.maxLength': 'Máximo 255 caracteres.',
  'vaccinations.form.dateAdministered.label': 'Fecha de aplicación',
  'vaccinations.form.nextDueDate.label': 'Próxima fecha de aplicación (opcional)',
  'vaccinations.form.save': 'Guardar cambios',
  'vaccinations.form.create': 'Crear vacunación',

  'vaccinations.create.title': 'Nueva vacunación',
  'vaccinations.create.description': 'Registra una vacunación para una mascota.',

  'vaccinations.common.back': 'Volver',
  'vaccinations.common.cancel': 'Cancelar',
  'vaccinations.common.delete': 'Eliminar',

  'vaccinations.toast.created': 'Vacunación creada',
  'vaccinations.toast.updated': 'Vacunación actualizada',
  'vaccinations.toast.deleted': 'Vacunación eliminada',
  'vaccinations.toast.selectPet': 'Selecciona primero una mascota',
  'vaccinations.toast.noClinic': 'No hay una clínica activa en la sesión. Inicia sesión de nuevo.',
  'vaccinations.toast.invalid': 'Datos de la vacunación no válidos',
});
