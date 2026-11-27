//==============================================================
//apps\mobile\src\components\ui\forms\AppUploadDocumentField.tsx
//==============================================================

import { AppUploadField, type AppUploadFieldProps } from './AppUploadField';

export type AppUploadDocumentFieldProps = Omit<AppUploadFieldProps, 'presentation'>;

/** Document-focused variant with ready-to-use labels for forms and applications. */
export function AppUploadDocumentField({
  label = 'Dokumen pendukung',
  buttonLabel = 'Pilih dokumen',
  acceptLabel = 'PDF, DOC, XLS, atau gambar',
  ...props
}: AppUploadDocumentFieldProps) {
  return <AppUploadField {...props} label={label} buttonLabel={buttonLabel} acceptLabel={acceptLabel} presentation="list" />;
}
